export default function manifest() {
  return {
    name: 'Hotel DJ Palace Admin',
    short_name: 'DJP Admin',
    description: 'Hotel DJ Palace Puri - Official Admin Management Portal',
    start_url: '/admin',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#070709',
    theme_color: '#dc2626',
    icons: [
      {
        src: '/icons/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/maskable-icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
