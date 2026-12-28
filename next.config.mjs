/** @type {import('next').NextConfig} */
const nextConfig = {
	compiler: {
		removeConsole: process.env.NODE_ENV === 'production',
	},
	deploymentId: process.env.NEXT_DEPLOYMENT_ID,
	devIndicators: false,
	images: {
		unoptimized: true,
	},
	output: 'standalone',
}

export default nextConfig
