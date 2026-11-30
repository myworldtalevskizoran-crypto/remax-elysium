import type { NextConfig } from 'next';
const config: NextConfig = {
  poweredByHeader: false,
  images: { formats: ['image/avif', 'image/webp'],remotePatterns:[
    {protocol:'https',hostname:'upload.wikimedia.org',pathname:'/wikipedia/commons/5/59/Valletta_Street.jpg',search:''},
    {protocol:'https',hostname:'upload.wikimedia.org',pathname:'/wikipedia/commons/1/1e/Streets_of_Mdina_1.jpg',search:''}
  ] },
  async headers() {
    return [{source: '/:path*', headers: [
      ...(process.env.VERCEL_ENV==='preview'?[{key:'X-Robots-Tag',value:'noindex, nofollow'}]:[]),
      {key:'X-Content-Type-Options',value:'nosniff'},
      {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
      {key:'X-Frame-Options',value:'DENY'},
      {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
      {key:'Content-Security-Policy',value:"frame-ancestors 'none'; base-uri 'self'; object-src 'none'"},
    ]}];
  },
};
export default config;
