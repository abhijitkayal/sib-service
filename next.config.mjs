/** @type {import('next').NextConfig} */
const nextConfig = {
  // Optimize for production
  compress: true,
  
  // Important for cPanel deployment
  output: 'standalone', // Reduces deployment size
  
  // Image optimization
  images: {
    unoptimized: true, // Better for cPanel compatibility
  },
  
  // Disable x-powered-by header for security
  poweredByHeader: false,
  
  // Experimental features for better cPanel compatibility
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb', // For file uploads
    },
  },
};

export default nextConfig;
