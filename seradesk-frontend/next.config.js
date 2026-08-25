/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Browser-only libraries (AI background removal runs on WASM in the
      // client); their Node builds must never enter the server bundle.
      config.resolve.alias = {
        ...config.resolve.alias,
        "@imgly/background-removal": false,
        "onnxruntime-web": false,
        // konva's node entry wants the native `canvas` package; the editor is
        // client-only (next/dynamic ssr:false), so stub it on the server.
        canvas: false,
      };
    }
    return config;
  },
};

module.exports = nextConfig;
