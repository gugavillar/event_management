'use client'
import { OctagonAlert } from 'lucide-react'
import { type Dispatch, memo, type SetStateAction } from 'react'
import toast from 'react-hot-toast'

import { Button, Header, Modal, Text } from '@/components/Atoms'
import type { SelectedUser } from '@/components/Templates'
import { USERS_MODAL_TYPE } from '@/constants'
import { useDeleteUser } from '@/services/queries/users'

type UserDeleteModalProps = {
	selectedUser: SelectedUser | null
	setSelectedUser: Dispatch<SetStateAction<SelectedUser | null>>
}

export const UserDeleteModal = memo(({ selectedUser, setSelectedUser }: UserDeleteModalProps) => {
	const { remove, isPending } = useDeleteUser()

	const handleRemoveUser = async () => {
		if (!selectedUser?.id) return
		await remove(selectedUser.id, {
			onError: () => toast.error('Erro ao excluir usuário'),
			onSuccess: () => {
				setSelectedUser(null)
				toast.success('Usuário excluído com sucesso!')
			},
		})
	}

	const handleCloseModal = () => {
		setSelectedUser(null)
	}

	return (
		<Modal onOpenChange={handleCloseModal} open={selectedUser?.modal === USERS_MODAL_TYPE.DELETE}>
			<div className="flex flex-col items-center justify-center">
				<div className="flex flex-col items-center justify-between gap-6">
					<OctagonAlert className="text-amber-300" size={64} />
					<div className="space-y-4 text-center">
						<Header as="h3" className="text-2xl">
							Deseja excluir esse usuário?
						</Header>
						<Text>
							Ao excluir este usuário, ele perderá imediatamente o acesso à aplicação. Todos os eventos criados por ele
							serão automaticamente transferidos para o admin.
						</Text>
					</div>
					<div className="flex w-full items-center justify-between gap-x-8">
						<Button
							className="w-full items-center justify-center transition-colors duration-500 hover:bg-gray-200"
							disabled={isPending}
							onClick={handleCloseModal}
							type="button"
						>
							Cancelar
						</Button>
						<Button
							className="w-full items-center justify-center border-transparent bg-teal-500 text-gray-50 transition-colors duration-500 hover:bg-teal-400 hover:text-slate-800"
							disabled={isPending}
							isLoading={isPending}
							onClick={handleRemoveUser}
						>
							Confirmar
						</Button>
					</div>
				</div>
			</div>
		</Modal>
	)
})

UserDeleteModal.displayName = 'UserDeleteModal'
