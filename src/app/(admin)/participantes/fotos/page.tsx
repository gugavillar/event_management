import { Pictures } from '@/components/Templates'
import { generatePage, QUERY_KEYS } from '@/constants'
import { HydrationProvider } from '@/providers/HydrationProver'
import { getParticipants, getParticipantsCities } from '@/services/queries/participants'

type SearchParams = {
	searchParams: Promise<{
		eventId?: string
		city?: string
		searchParticipant?: string
		pageParticipant?: string
	}>
}

export default async function PicturesPage({ searchParams }: SearchParams) {
	const params = await searchParams.then((res) => ({
		city: res.city ?? '',
		eventId: res.eventId ?? '',
		page: res.pageParticipant ?? '',
		searchParticipant: res.searchParticipant ?? '',
	}))

	const eventId = params.eventId
	const city = params.city
	const searchParticipant = params.searchParticipant
	const page = generatePage(params.page)

	const getCities = () => getParticipantsCities(false, eventId)
	const getAllParticipants = () =>
		getParticipants({
			eventId: eventId,
			page,
			participantCity: city,
			searchParticipant: searchParticipant,
		})

	return (
		<HydrationProvider queryFn={getCities} queryKey={[QUERY_KEYS.PARTICIPANTS_CITIES, undefined, eventId]}>
			<HydrationProvider
				queryFn={getAllParticipants}
				queryKey={[QUERY_KEYS.PARTICIPANTS, eventId, searchParticipant, undefined, city, undefined, page]}
			>
				<Pictures />
			</HydrationProvider>
		</HydrationProvider>
	)
}
