import { api } from '@/services/api'
import { ENDPOINTS } from '@/services/endpoints'

import type { UserAPI } from '../users.type'

export const deleteUser = async (userId: UserAPI['id']) => {
	const response = await api.delete(ENDPOINTS.DELETE_USER(userId))

	return response.data
}
