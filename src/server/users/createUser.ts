import bcrypt from 'bcryptjs'

import { UserSchema, type UserSchemaType } from '@/components/Organisms/UserDrawer/UserDrawer.schema'
import { prisma } from '@/lib/prisma'
import { sendPasswordMail } from '@/utils/mail'
import { generateTemporaryPassword } from '@/utils/password'

export const createUser = async (data: UserSchemaType) => {
	try {
		UserSchema.parse({ ...data })

		const password = generateTemporaryPassword()

		const user = await prisma.user.create({
			data: {
				email: data.email,
				name: data.name,
				passwordHash: bcrypt.hashSync(password, 10),
				role: JSON.stringify({ dashboard: true }),
			},
		})

		await sendPasswordMail({ email: user.email, name: user.name, password })

		// Não devolve o registro completo, que contém o hash da senha
		return { id: user.id }
	} catch (error) {
		console.error('@createUser error:', error)
		throw Error
	}
}
