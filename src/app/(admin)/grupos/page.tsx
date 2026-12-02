import type { UUID } from 'node:crypto'

import { Groups } from '@/components/Templates'
import { QUERY_KEYS } from '@/constants'
import { HydrationProvider } from '@/providers/HydrationProver'
import { getGroupByEventId } from '@/services/queries/groups'

type SearchParams = {
	searchParams: Promise<{
		groupEventId?: string
		searchMemberGroup?: string
	}>
}

export default async function GroupsPage({ searchParams }: SearchParams) {
	const params = await searchParams.then((res) => ({
		groupEventId: res.groupEventId ?? '',
		searchMemberGroup: res.searchMemberGroup ?? '',
	}))
	const eventId = params.groupEventId
	const searchMemberGroup = params.searchMemberGroup

	const getGroups = () => getGroupByEventId(eventId as UUID, searchMemberGroup)

	return (
		<HydrationProvider queryFn={getGroups} queryKey={[QUERY_KEYS.GROUPS, eventId, searchMemberGroup]}>
			<Groups />
		</HydrationProvider>
	)
}
