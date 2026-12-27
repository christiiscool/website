import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/index.html" }],
      afterFiles: [],
      fallback: [],
    };
  },

  async redirects() {
    return [
      { source: "/about", destination: "/#about", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: true },
      { source: "/experience", destination: "/resume.html", permanent: true },
      { source: "/projects", destination: "/projects.html", permanent: true },
      { source: "/research", destination: "/research.html", permanent: true },
      { source: "/research-qf206.html", destination: "/dynamic-factor-timing.html", permanent: true },
    ];
  },
};

export default nextConfig;
