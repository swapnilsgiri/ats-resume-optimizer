/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@ats/services", "@ats/backend"],
  serverExternalPackages: ["pdf-parse", "mammoth", "pdf-lib"]
};

export default nextConfig;
