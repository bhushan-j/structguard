import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/services/estimation", destination: "/services#estimation", permanent: false },
      { source: "/services/bim", destination: "/services#bim", permanent: false },
      {
        source: "/services/project-management",
        destination: "/services#project-management",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
