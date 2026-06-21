/** @type {import('next').NextConfig} */
const nextConfig = {
  // Use a wildcard so the dev server accepts requests across all ports and Cloud Shell restarts
  allowedDevOrigins: ['*.cloudshell.dev'],
  
  // Whitelist the proxy origin to ensure Server Actions do not fail when handling Neondb mutations
  experimental: {
    serverActions: {
      allowedOrigins: ['*.cloudshell.dev'],
    },
  },
}

module.exports = nextConfig

module.exports = {
  allowedDevOrigins: ['3001-cs-553118797525-default.cs-europe-west4-pear.cloudshell.dev'],
}