import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { ZodError } from 'zod'

import { authOptions } from '@/app/api/auth/[...nextauth]/authOptions'
import { hasPermission, ROUTE_PERMISSIONS, safeParse } from '@/constants'
import { formatZodValidationErrors } from '@/formatters'
import { prisma } from '@/lib/prisma'

const isDevelopmentEnvironment = process.env.NODE_ENV !== 'production'

type Permission = (typeof ROUTE_PERMISSIONS)[keyof typeof ROUTE_PERMISSIONS]

type RequestProcessProps<T> = {
	functions: () => Promise<T>
	isNecessarySession?: boolean
	successMessage?: string
	permission?: Permission | Permission[]
}
export async function requestProcess<T>({
	functions,
	isNecessarySession = true,
	successMessage,
	permission,
}: RequestProcessProps<T>) {
	try {
		const session = await getServerSession(authOptions)

		if (isNecessarySession) {
			if (!session?.user) {
				return NextResponse.json(
					{
						error: 'Usuário não autenticado!',
						message: 'Usuário não autenticado!',
					},
					{ status: 401 }
				)
			}

			const isValidUser = await prisma.user.findUnique({
				where: {
					email: session.user.email as string,
				},
			})

			if (!isValidUser) {
				return NextResponse.json(
					{
						error: 'Erro de autenticação.',
						message: 'Usuário não encontrado!',
					},
					{
						status: 409,
					}
				)
			}

			if (isValidUser.deletedAt) {
				return NextResponse.json(
					{
						error: 'Erro de autenticação.',
						message: 'Usuário bloqueado!',
					},
					{
						status: 409,
					}
				)
			}

			if (permission) {
				const { data: roles } = safeParse(isValidUser.role)
				const allowed = [permission].flat().some((item) => hasPermission(roles, item))

				if (!allowed) {
					return NextResponse.json({ error: 'Sem permissão', message: 'Sem permissão' }, { status: 403 })
				}
			}
		}
		const data = await functions()

		if (data instanceof Response) {
			return data
		}

		if (data instanceof NextResponse) {
			return data
		}

		return NextResponse.json({
			data,
			...(successMessage && { message: successMessage }),
		})
	} catch (error: any) {
		if (error.code === 'ECONNREFUSED') {
			return NextResponse.json(
				{
					error: 'Sessão inválida (falha de conexão com banco)',
					forceLogout: true,
				},
				{ status: 401 }
			)
		}

		if (error instanceof ZodError) {
			const errorsFormatted = formatZodValidationErrors(error.issues)

			return NextResponse.json(
				{
					error: 'Erro de validação dos campos.',
					message: errorsFormatted,
				},
				{ status: 422 }
			)
		}

		return NextResponse.json(
			{
				error: 'Erro interno do servidor!',
				...(isDevelopmentEnvironment && {
					error_description: error,
				}),
			},
			{ status: 500 }
		)
	}
}

export const canRegisterInternally = async (route: keyof typeof ROUTE_PERMISSIONS) => {
	const session = await getServerSession(authOptions)

	if (!session?.user?.email) return false

	const user = await prisma.user.findUnique({
		where: { email: session.user.email },
	})

	if (!user || user.deletedAt) return false

	const { data: roles } = safeParse(user.role)

	return hasPermission(roles, ROUTE_PERMISSIONS[route])
}
