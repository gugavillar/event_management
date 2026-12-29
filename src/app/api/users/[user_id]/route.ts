import type { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'

import { getUserById, removeUserById } from '@/server'
import { requestProcess } from '@/utils/prisma'

import { authOptions } from '../../auth/[...nextauth]/authOptions'

type Params = {
	params: Promise<{
		user_id?: string
	}>
}

const handleGet = async (_: NextRequest, { params }: Params) => {
	const routeParams = await params.then((res) => res.user_id ?? '')
	return await requestProcess({
		functions: async () => getUserById(routeParams),
		permission: 'users',
	})
}

const handleDelete = async (_: NextRequest, { params }: Params) => {
	const session = await getServerSession(authOptions)
	const routeParam = await params.then((res) => res.user_id ?? '')

	return await requestProcess({
		functions: async () => await removeUserById(routeParam, session?.user?.id as string),
		permission: 'users',
	})
}

export { handleDelete as DELETE, handleGet as GET }
