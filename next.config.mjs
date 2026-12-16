const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export for GitHub Pages. Posts are edited in the owner's knowledge dashboard
  // (or as Markdown in content/posts/), so the site needs no server routes.
  output: 'export',
  reactStrictMode: true,
  trailingSlash: true,
  basePath,
  assetPrefix: basePath || undefined,
  poweredByHeader: false,
  images: { unoptimized: true },
  typescript: { ignoreBuildErrors: false }
};

export default nextConfig;
