/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  // The app is a single page now, so the old page URLs go back to the home page.
  redirects() {
    return [
      { source: "/hard-disks", destination: "/", permanent: false },
      { source: "/clones", destination: "/", permanent: false },
      { source: "/add-clone", destination: "/", permanent: false },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
