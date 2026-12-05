import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'asfales.gr | Ανακλήσεις & Ποιότητα Νερού',
    short_name: 'asfales.gr',
    description: 'Επίσημες ανακλήσεις προϊόντων και ειδοποιήσεις για την ποιότητα του νερού.',
    lang: 'el',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#FFFFFF',
    theme_color: '#0F2942',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
