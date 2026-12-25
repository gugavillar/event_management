import { api } from '@/services/api'
import { ENDPOINTS } from '@/services/endpoints'

type UpdatePasswordArgs = {
	currentPassword: string
	password: string
}

export const updatePassword = async ({ currentPassword, password }: UpdatePasswordArgs) => {
	const response = await api.patch(ENDPOINTS.UPDATE_USER_PASSWORD, {
		currentPassword,
		password,
	})

	return response.data
}
