const path = require("path");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  turbopack: {
    // Keep module resolution anchored to this app (the user home dir has a
    // stray package-lock.json that Turbopack would otherwise consider).
    root: __dirname,
    resolveAlias: {
      // konva's node entry wants the native `canvas` package; the editor is
      // client-only (next/dynamic ssr:false), so resolve it to an empty stub.
      canvas: path.join(__dirname, "stubs", "empty.js"),
    },
  },
};

module.exports = nextConfig;
