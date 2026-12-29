import { RotateCcwKey, Trash2, UserLock, UserRoundKey } from 'lucide-react'

import { Tooltip, UserTag } from '@/components/Atoms'
import { COMMON_PROPS_TOOLTIPS_BUTTON_TABLE, USER_STATUS } from '@/constants'
import type { UserAPI } from '@/services/queries/users/users.type'

export const HEADER_LABELS = [
	{
		accessor: 'name',
		label: 'Nome',
	},
	{
		accessor: 'email',
		label: 'Email',
	},
	{
		accessor: 'firstAccess',
		label: 'Primeiro acesso',
	},
	{
		accessor: 'status',
		label: 'Status',
	},
	{
		accessor: 'actions',
		label: '',
	},
]

export const formatTableData = (
	data: Array<UserAPI> | undefined,
	userId: string,
	handleOpenPermissionDrawer: (id: UserAPI['id']) => void,
	handleResetPassword: (id: UserAPI['id']) => void,
	handleBlockUser: (id: UserAPI['id']) => void,
	handleDeleteUser: (id: UserAPI['id']) => void
) => {
	if (!data) return []

	return data
		?.map((user) => ({
			...user,
			actions: (
				<div className="flex space-x-4">
					<Tooltip
						{...COMMON_PROPS_TOOLTIPS_BUTTON_TABLE}
						trigger={
							<UserRoundKey className="cursor-pointer" onClick={() => handleOpenPermissionDrawer(user.id)} size={20} />
						}
					>
						Permissões
					</Tooltip>
					<Tooltip
						{...COMMON_PROPS_TOOLTIPS_BUTTON_TABLE}
						trigger={<RotateCcwKey className="cursor-pointer" onClick={() => handleResetPassword(user.id)} size={20} />}
					>
						Redefinir senha
					</Tooltip>
					<Tooltip
						{...COMMON_PROPS_TOOLTIPS_BUTTON_TABLE}
						trigger={<UserLock className="cursor-pointer" onClick={() => handleBlockUser(user.id)} size={20} />}
					>
						Bloquear usuário
					</Tooltip>
					<Tooltip
						{...COMMON_PROPS_TOOLTIPS_BUTTON_TABLE}
						trigger={<Trash2 className="cursor-pointer" onClick={() => handleDeleteUser(user.id)} size={20} />}
					>
						Remover usuário
					</Tooltip>
				</div>
			),
			firstAccess: user.firstAccess ? 'Sim' : 'Não',
			status: <UserTag status={!user.deletedAt ? USER_STATUS.ACTIVE : USER_STATUS.INACTIVE} />,
		}))
		.filter((user) => user.id !== userId)
}
