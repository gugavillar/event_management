import bcrypt from 'bcryptjs'
import { NextResponse } from 'next/server'
import { z } from 'zod'

import { prisma } from '@/lib/prisma'
import { sendPasswordMail } from '@/utils/mail'
import { generateTemporaryPassword } from '@/utils/password'

export const resetUserPassword = async (userId: string, userIdLogged: string) => {
	try {
		z.object({
			userId: z.uuid(),
			userIdLogged: z.uuid(),
		}).parse({ userId, userIdLogged })

		const isSameUser = userId === userIdLogged

		if (isSameUser) {
			return NextResponse.json(
				{
					error: 'Você não pode redefinir sua própria senha',
				},
				{
					status: 400,
				}
			)
		}

		const password = generateTemporaryPassword()

		const user = await prisma.user.update({
			data: {
				firstAccess: true,
				passwordHash: bcrypt.hashSync(password, 10),
			},
			where: {
				id: userId,
			},
		})

		await sendPasswordMail({ email: user.email, name: user.name, password })

		return { id: user.id }
	} catch (error) {
		console.error('@resetUserPassword error:', error)
		throw Error
	}
}
