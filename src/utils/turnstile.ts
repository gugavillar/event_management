export const verifyTurnstile = async (token: unknown) => {
	const secret = process.env.TURNSTILE_SECRET_KEY
	if (!secret || typeof token !== 'string' || !token) return false

	const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
		body: new URLSearchParams({ response: token, secret }),
		method: 'POST',
	})
	const result = await response.json()
	return result.success === true
}
