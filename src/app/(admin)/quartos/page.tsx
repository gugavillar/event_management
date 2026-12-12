import type { UUID } from 'node:crypto'

import { Rooms } from '@/components/Templates'
import { QUERY_KEYS } from '@/constants'
import { HydrationProvider } from '@/providers/HydrationProver'
import { getRoomByEventId } from '@/services/queries/rooms'

type SearchParams = {
	searchParams: Promise<{
		roomEventId?: string
		searchMemberRoom?: string
	}>
}

export default async function RoomsPage({ searchParams }: SearchParams) {
	const params = await searchParams.then((res) => ({
		roomEventId: res.roomEventId ?? '',
		searchMemberRoom: res.searchMemberRoom ?? '',
	}))
	const eventId = params.roomEventId
	const searchMemberRoom = params.searchMemberRoom

	const getRooms = () => getRoomByEventId(eventId as UUID, searchMemberRoom)

	return (
		<HydrationProvider queryFn={getRooms} queryKey={[QUERY_KEYS.ROOMS, eventId, searchMemberRoom]}>
			<Rooms />
		</HydrationProvider>
	)
}
