import type { NextConfig } from "next";

// Sent with every page (not with the replies proxy.ts makes itself, a redirect or a 401). No other site may show this one
// in a frame, where someone signed in to the admin could be tricked into clicking through it. There is no
// Strict-Transport-Security because browsers already force HTTPS on all of .dev.
const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
};

export default nextConfig;
