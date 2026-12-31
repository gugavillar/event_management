import { NextResponse } from 'next/server'
import { z } from 'zod'

import { type ParticipantSchemaRouteType, participantSchemaRoute } from '@/app/api/participants/participant.schema'
import { deepTrim, MEMBERS } from '@/constants'
import { prisma } from '@/lib/prisma'
import { sendMail } from '@/utils/mail'
import { canRegisterInternally } from '@/utils/prisma'
import { verifyTurnstile } from '@/utils/turnstile'

export const createParticipant = async (
	data: ParticipantSchemaRouteType & { eventId: string },
	inscriptionType: string | null
) => {
	try {
		console.log(data)
		const parsed = participantSchemaRoute
			.extend({
				eventId: z.uuid(),
			})
			.parse(data)

		const { address, ...restData } = deepTrim(parsed)

		const isInternal = inscriptionType === 'internal'
		const isInterested = inscriptionType === 'interested'

		if (isInternal && !(await canRegisterInternally('/participantes/listagem'))) {
			return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
		}

		if (!isInternal && !(await verifyTurnstile((data as { turnstileToken?: string }).turnstileToken))) {
			return NextResponse.json({ error: 'Não foi possível confirmar que você é humano' }, { status: 400 })
		}

		const event = await prisma.event.findUnique({
			where: {
				id: restData.eventId,
			},
		})

		const isAllowed = isInternal || (isInterested ? event?.isInterestedListOpen : event?.isParticipantRegistrationOpen)

		if (!event || !isAllowed) {
			return NextResponse.json({ error: 'Inscrições encerradas' }, { status: 400 })
		}

		const isAlreadyRegistered = await prisma.participant.findFirst({
			where: {
				email: restData.email,
				eventId: restData.eventId,
			},
		})

		if (isAlreadyRegistered) {
			return NextResponse.json({ error: 'Participante já cadastrado' }, { status: 400 })
		}

		await prisma.$transaction(async (tx) => {
			const participant = await tx.participant.create({
				data: { ...restData, interested: isInterested },
			})

			await tx.participantAddress.create({
				data: {
					...address,
					participantId: participant.id,
				},
			})
		})

		// Enviado após salvar; uma falha no e-mail não invalida a inscrição
		await sendMail({
			email: restData.email,
			event: event.name,
			name: restData.name,
			type: MEMBERS.PARTICIPANT,
		}).catch((error) => console.error('@createParticipant sendMail error:', error))
	} catch (error) {
		console.error('@createParticipant error:', error)
		throw Error
	}
}
