import { Donation } from '@/components/Templates'
import { generatePage, QUERY_KEYS } from '@/constants'
import { HydrationProvider } from '@/providers/HydrationProver'
import { getDonations } from '@/services/queries/donations'

type SearchParams = {
	searchParams: Promise<{
		eventId?: string
		pageDonation?: string
	}>
}

export default async function DonationPage({ searchParams }: SearchParams) {
	const params = await searchParams.then((res) => ({
		eventId: res.eventId ?? '',
		page: res.pageDonation ?? '',
	}))
	const debounceValue = params.eventId
	const page = generatePage(params.page)

	const getAllDonations = async () => getDonations({ eventId: debounceValue, page })

	return (
		<HydrationProvider queryFn={getAllDonations} queryKey={[QUERY_KEYS.DONATIONS, debounceValue, page]}>
			<Donation />
		</HydrationProvider>
	)
}
