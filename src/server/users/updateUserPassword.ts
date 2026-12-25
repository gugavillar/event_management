import bcrypt from 'bcryptjs'
import { NextResponse } from 'next/server'
import { z } from 'zod'

import { prisma } from '@/lib/prisma'

export const updateUserPassword = async (userIdLogged: string, currentPassword: string, newPassword: string) => {
	try {
		z.object({
			currentPassword: z.string().min(1),
			newPassword: z.string().min(6),
			userIdLogged: z.uuid(),
		}).parse({ currentPassword, newPassword, userIdLogged })

		const isUserExist = await prisma.user.findUnique({
			where: {
				id: userIdLogged,
			},
		})

		if (!isUserExist) {
			return NextResponse.json(
				{
					error: 'Usuário nao encontrado',
				},
				{
					status: 400,
				}
			)
		}

		if (!(await bcrypt.compare(currentPassword, isUserExist.passwordHash))) {
			return NextResponse.json({ error: 'Senha atual incorreta' }, { status: 400 })
		}

		if (currentPassword === newPassword) {
			return NextResponse.json({ error: 'A nova senha deve ser diferente da atual' }, { status: 400 })
		}

		return await prisma.user.update({
			data: {
				firstAccess: false,
				passwordHash: bcrypt.hashSync(newPassword, 10),
			},
			where: {
				id: userIdLogged,
			},
		})
	} catch (error) {
		console.error('@updateUserPassword error:', error)
		throw Error
	}
}
