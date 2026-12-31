import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'YUKTI — The Universe Within You',
    short_name: 'YUKTI',
    description:
      'Explore five Panch Tatva islands, cognitive & emotional well-being games, and Shanti Sthal mindfulness — online or offline.',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#070918',
    theme_color: '#090B1A',
    categories: ['education', 'health', 'lifestyle'],
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
