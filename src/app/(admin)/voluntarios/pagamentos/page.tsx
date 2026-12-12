import { VolunteersPayments } from '@/components/Templates'
import { generatePage, QUERY_KEYS } from '@/constants'
import { HydrationProvider } from '@/providers/HydrationProver'
import { getPayments, getVolunteersCities } from '@/services/queries/volunteers'

type SearchParams = {
	searchParams: Promise<{
		searchVolunteer?: string
		eventId?: string
		paymentType?: string
		pageVolunteerPayment?: string
		cityVolunteer?: string
	}>
}

export default async function VolunteersPaymentsPage({ searchParams }: SearchParams) {
	const params = await searchParams.then((res) => ({
		cityVolunteer: res.cityVolunteer ?? '',
		eventId: res.eventId ?? '',
		pageVolunteerPayment: res.pageVolunteerPayment ?? '',
		paymentType: res.paymentType ?? '',
		searchVolunteer: res.searchVolunteer ?? '',
	}))
	const debounceSearchValue = params.searchVolunteer
	const debounceEventIdValue = params.eventId
	const debounceCityValue = params.cityVolunteer
	const debouncePaymentType = params.paymentType
	const page = generatePage(params.pageVolunteerPayment)

	const getAllPayments = () =>
		getPayments({
			eventId: debounceEventIdValue,
			page,
			paymentType: debouncePaymentType,
			searchVolunteer: debounceSearchValue,
			volunteerCity: debounceCityValue,
		})
	const getCities = () => getVolunteersCities(debounceEventIdValue)

	return (
		<HydrationProvider
			queryFn={getAllPayments}
			queryKey={[
				QUERY_KEYS.VOLUNTEERS_PAYMENTS,
				debounceEventIdValue,
				debounceSearchValue,
				debouncePaymentType,
				debounceCityValue,
				page,
			]}
		>
			<HydrationProvider queryFn={getCities} queryKey={[QUERY_KEYS.VOLUNTEERS_CITIES, debounceEventIdValue]}>
				<VolunteersPayments />
			</HydrationProvider>
		</HydrationProvider>
	)
}
