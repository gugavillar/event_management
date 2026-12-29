import { NextResponse } from 'next/server'
import { z } from 'zod'

import { prisma } from '@/lib/prisma'

import { adminUser } from '../../../prisma/data'

export const removeUserById = async (id: string, userIdLogged: string) => {
	try {
		z.object({
			id: z.uuid(),
			userIdLogged: z.uuid(),
		}).parse({ id, userIdLogged })

		const isSameUser = id === userIdLogged

		if (isSameUser) {
			return NextResponse.json(
				{
					error: 'Você não excluir seu próprio usuário',
				},
				{
					status: 400,
				}
			)
		}

		const hasEventCreatedByUser = await prisma.event.findMany({
			where: {
				userId: id,
			},
		})

		const userAdmin = await prisma.user.findFirstOrThrow({
			where: { email: adminUser.email },
		})

		if (hasEventCreatedByUser.length) {
			prisma.event.updateMany({
				data: {
					userId: userAdmin?.id,
				},
				where: {
					userId: id,
				},
			})
		}

		return await prisma.user.delete({
			where: {
				id,
			},
		})
	} catch (error) {
		console.error('@removeUserById error:', error)
		throw Error
	}
}
