import bcrypt from 'bcryptjs'
import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'

import { safeParse } from '@/constants'
import { prisma } from '@/lib/prisma'
import { verifyTurnstile } from '@/utils/turnstile'

const COOKIE_PREFIX = 'event-manager'
const isProduction = process.env.NODE_ENV === 'production'

export const authOptions: NextAuthOptions = {
	callbacks: {
		async jwt({ token, user }) {
			if (user) {
				token.role = user.role
				token.firstAccess = user.firstAccess
			}

			if (token.sub) {
				const currentUser = await prisma.user.findUnique({
					select: {
						deletedAt: true,
					},
					where: { id: token.sub },
				})

				if (!currentUser || currentUser.deletedAt) {
					token.invalid = true
				}
			}

			return token
		},

		async session({ session, token }) {
			if (token.invalid) {
				return {
					...session,
					expires: new Date(0).toISOString(),
					user: undefined,
				}
			}

			if (session.user) {
				session.user.id = token.sub as string
				session.user.role = token.role
				session.user.firstAccess = token.firstAccess
			}

			return session
		},
	},
	cookies: {
		callbackUrl: {
			name: `${COOKIE_PREFIX}.callback-url`,
			options: {
				path: '/',
				sameSite: 'lax',
				secure: isProduction,
			},
		},
		csrfToken: {
			name: `${COOKIE_PREFIX}.csrf-token`,
			options: {
				httpOnly: true,
				path: '/',
				sameSite: 'lax',
				secure: isProduction,
			},
		},
		sessionToken: {
			name: `${COOKIE_PREFIX}.session-token`,
			options: {
				httpOnly: true,
				path: '/',
				sameSite: 'lax',
				secure: isProduction,
			},
		},
	},

	pages: {
		signIn: '/',
	},
	providers: [
		CredentialsProvider({
			authorize: async (credentials) => {
				if (!credentials) {
					throw new Error('Credenciais inválidas!')
				}

				const { email, password, turnstileToken } = credentials

				if (!(await verifyTurnstile(turnstileToken))) {
					throw new Error('Não foi possível confirmar que você é humano')
				}

				const user = await prisma.user.findUnique({
					where: { email },
				})

				if (!user) {
					throw new Error('Usuário não encontrado!')
				}

				const isValidPassword = bcrypt.compareSync(password, user.passwordHash)

				if (!isValidPassword) {
					throw new Error('Senha incorreta!')
				}

				const { data: parsedRoles, success } = safeParse(user.role)

				if (!success) {
					throw new Error('Erro ao analisar as permissões do usuário!')
				}

				if (!parsedRoles) {
					throw new Error('Usuário sem permissão!')
				}

				if (user.deletedAt) {
					throw new Error('Usuário bloqueado!')
				}

				return {
					email: user.email,
					firstAccess: user.firstAccess,
					id: user.id,
					name: user.name,
					role: user.role,
				}
			},

			credentials: {
				email: {
					label: 'Email',
					placeholder: 'seu-emai@email.com.br',
					type: 'text',
				},
				password: {
					label: 'Password',
					type: 'password',
				},
				turnstileToken: {
					type: 'hidden',
				},
			},
			name: 'credentials',
		}),
	],
	secret: process.env.NEXTAUTH_SECRET,

	session: {
		maxAge: 60 * 60 * 24, // 1 day
		strategy: 'jwt',
		updateAge: 60 * 60, // 1 hour
	},
}
