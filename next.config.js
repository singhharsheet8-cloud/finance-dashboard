/** @type {import('next').NextConfig} */
const nextConfig = {
  // Vercel deployment - API routes work as serverless functions
  // Remove static export to enable API routes
  images: {
    domains: ['www.moneycontrol.com', 'www.nseindia.com', 'www.bseindia.com'],
  },
};

module.exports = nextConfig;
