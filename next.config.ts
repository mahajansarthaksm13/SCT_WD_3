import type { NextConfig } from "next";

/* GitHub Pages serves static files only, so the app is exported rather than
   run on a Node server. Nothing here needs one: every route prerenders, and
   there are no server actions, route handlers or dynamic APIs.

   basePath is applied only in CI. Project Pages are served from
   /<repo>, so assets must be prefixed there — but applying that locally
   would move `npm run dev` off localhost:3000/ for no reason. */
const isPages = process.env.GITHUB_ACTIONS === "true";

const nextConfig: NextConfig = {
  output: "export",
  basePath: isPages ? "/SCT_WD_3" : undefined,
  // The export target has no image optimisation server.
  images: { unoptimized: true },
};

export default nextConfig;
