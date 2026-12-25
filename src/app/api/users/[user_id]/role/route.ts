import type { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'

import { authOptions } from '@/app/api/auth/[...nextauth]/authOptions'
import type { UserPermissionDrawerType } from '@/components/Organisms/UserPermissionDrawer/UserPermissionDrawer.schema'
import { updateUserRole } from '@/server'
import { requestProcess } from '@/utils/prisma'

type Params = {
	params: Promise<{
		user_id?: string
	}>
}

const handleUpdate = async (request: NextRequest, { params }: Params) => {
	const session = await getServerSession(authOptions)
	const body: { permissions: UserPermissionDrawerType } = await request.json()
	const routeParam = await params.then((res) => res.user_id ?? '')

	return await requestProcess({
		functions: async () => await updateUserRole(routeParam, body.permissions, session?.user?.id as string),
		permission: 'users',
	})
}

export { handleUpdate as PATCH }
