import type { NextRequest } from 'next/server'

import { getParticipantsCities } from '@/server'
import { requestProcess } from '@/utils/prisma'

const handleGet = async (request: NextRequest) => {
	const isInterestedParams = Boolean(request.nextUrl.searchParams.get('isInterested'))
	const eventIdParams = request.nextUrl.searchParams.get('eventId')
	const isOnlyConfirmed = Boolean(request.nextUrl.searchParams.get('isOnlyConfirmed'))
	return await requestProcess({
		functions: async () => await getParticipantsCities(isInterestedParams, eventIdParams, isOnlyConfirmed),
		permission: ['participants.list', 'participants.interest', 'participants.picture'],
	})
}

export { handleGet as GET }
