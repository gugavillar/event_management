import type { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'

import type { UserSchemaType } from '@/components/Organisms/UserDrawer/UserDrawer.schema'
import { createUser, getAllUsers, updateUserPassword } from '@/server'
import { requestProcess } from '@/utils/prisma'

import { authOptions } from '../auth/[...nextauth]/authOptions'

const handlerPost = async (request: NextRequest) => {
	const body: UserSchemaType = await request.json()

	return await requestProcess({
		functions: async () => await createUser(body),
		permission: 'users',
	})
}

const handlerGet = async (request: NextRequest) => {
	const searchParams = request.nextUrl.searchParams.get('searchUser')
	const pageParams = Number(request.nextUrl.searchParams.get('pageUser')) || 1

	return await requestProcess({
		functions: async () => await getAllUsers(searchParams, pageParams),
		permission: 'users',
	})
}

const handleUpdate = async (request: NextRequest) => {
	const session = await getServerSession(authOptions)
	const body: { currentPassword: string; password: string } = await request.json()

	return await requestProcess({
		functions: async () => await updateUserPassword(session?.user?.id as string, body.currentPassword, body.password),
	})
}

export { handlerGet as GET, handlerPost as POST, handleUpdate as PATCH }
