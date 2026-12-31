import { NextResponse } from 'next/server'
import { z } from 'zod'

import { type VolunteerSchemaRouteType, volunteerSchemaRoute } from '@/app/api/volunteers/volunteer.schema'
import { deepTrim, MEMBERS } from '@/constants'
import { prisma } from '@/lib/prisma'
import { sendMail } from '@/utils/mail'
import { canRegisterInternally } from '@/utils/prisma'
import { verifyTurnstile } from '@/utils/turnstile'

export const createVolunteer = async (
	data: VolunteerSchemaRouteType & { eventId: string },
	inscriptionType: string | null
) => {
	try {
		const parsed = volunteerSchemaRoute
			.extend({
				eventId: z.uuid(),
			})
			.parse(data)

		const { address, ...restData } = deepTrim(parsed)

		const isInternal = inscriptionType === 'internal'

		if (isInternal && !(await canRegisterInternally('/voluntarios/listagem'))) {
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

		if (!event || (!isInternal && !event.isVolunteerRegistrationOpen)) {
			return NextResponse.json({ error: 'Inscrições encerradas' }, { status: 400 })
		}

		const isAlreadyRegistered = await prisma.volunteer.findFirst({
			where: {
				email: restData.email,
				eventId: restData.eventId,
			},
		})

		if (isAlreadyRegistered) {
			return NextResponse.json({ error: 'Voluntário já cadastrado' }, { status: 400 })
		}

		await prisma.$transaction(async (tx) => {
			const volunteer = await tx.volunteer.create({
				data: restData,
			})

			await tx.volunteerAddress.create({
				data: {
					...address,
					volunteerId: volunteer.id,
				},
			})
		})

		// Enviado após salvar; uma falha no e-mail não invalida a inscrição
		await sendMail({
			email: restData.email,
			event: event.name,
			name: restData.name,
			type: MEMBERS.VOLUNTEER,
		}).catch((error) => console.error('@createVolunteer sendMail error:', error))
	} catch (error) {
		console.error('@createVolunteer error:', error)
		throw Error
	}
}
