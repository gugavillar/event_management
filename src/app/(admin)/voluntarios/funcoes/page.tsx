import { VolunteersFunctions } from '@/components/Templates'
import { QUERY_KEYS } from '@/constants'
import { HydrationProvider } from '@/providers/HydrationProver'
import { getFunctions } from '@/services/queries/volunteers'

type SearchParams = {
	searchParams: Promise<{
		eventId?: string
		searchFunction?: string
	}>
}

export default async function VolunteersFunctionsPage({ searchParams }: SearchParams) {
	const params = await searchParams.then((res) => ({
		eventId: res.eventId ?? '',
		searchFunction: res.searchFunction ?? '',
	}))
	const debounceValue = params.searchFunction
	const debounceEventId = params.eventId

	const getAllFunctions = () => getFunctions({ eventId: debounceEventId, searchFunction: debounceValue })

	return (
		<HydrationProvider
			queryFn={getAllFunctions}
			queryKey={[QUERY_KEYS.VOLUNTEERS_FUNCTIONS, debounceValue, debounceEventId]}
		>
			<VolunteersFunctions />
		</HydrationProvider>
	)
}
