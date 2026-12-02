import { Dashboard } from '@/components/Templates'
import { QUERY_KEYS } from '@/constants'
import { HydrationProvider } from '@/providers/HydrationProver'
import { getDashboardData } from '@/services/queries/dashboard'

type SearchParams = {
	searchParams: Promise<{
		eventId?: string
	}>
}

export default async function DashboardPage({ searchParams }: SearchParams) {
	const debounceEventId = await searchParams.then((res) => res.eventId ?? '')

	const dashboardData = () => getDashboardData({ eventId: debounceEventId })

	return (
		<HydrationProvider queryFn={dashboardData} queryKey={[QUERY_KEYS.DASHBOARD, debounceEventId]}>
			<Dashboard />
		</HydrationProvider>
	)
}
