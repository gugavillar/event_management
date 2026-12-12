import { dehydrate, HydrationBoundary, noop } from '@tanstack/react-query'
import type { ReactNode } from 'react'

import { getQueryClient } from '@/constants'

type HydrationProviderProps = {
	children: ReactNode
	queryFn: () => Promise<unknown>
	queryKey: Array<unknown>
}

export const HydrationProvider = async ({ queryFn, queryKey, children }: HydrationProviderProps) => {
	const query = getQueryClient()

	await query
		.query({
			queryFn,
			queryKey,
		})
		.catch(noop)

	return <HydrationBoundary state={dehydrate(query)}>{children}</HydrationBoundary>
}
