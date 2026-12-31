'use client'
import Script from 'next/script'
import { useEffect, useRef, useState } from 'react'

type TurnstileApi = {
	render: (element: HTMLElement, options: Record<string, unknown>) => string
	remove: (widgetId: string) => void
}

declare global {
	interface Window {
		turnstile?: TurnstileApi
	}
}

export const Turnstile = ({ onToken }: { onToken: (token: string) => void }) => {
	const ref = useRef<HTMLDivElement>(null)
	const [isReady, setIsReady] = useState(false)

	useEffect(() => {
		if (!isReady || !ref.current || !window.turnstile) return
		const widgetId = window.turnstile.render(ref.current, {
			appearance: 'interaction-only',
			callback: onToken,
			'error-callback': () => onToken(''),
			'expired-callback': () => onToken(''),
			sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
		})
		return () => window.turnstile?.remove(widgetId)
	}, [isReady, onToken])

	return (
		<>
			<Script
				onReady={() => setIsReady(true)}
				src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
			/>
			<div className="flex justify-center" ref={ref} />
		</>
	)
}
