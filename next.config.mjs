/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_POSTGRES_DB_URL: process.env.POSTGRES_DB_URL,
    NEXT_PUBLIC_POSTGRES_DB_URL_TEST: process.env.POSTGRES_DB_URL_TEST,
  },
};

export default nextConfig;
