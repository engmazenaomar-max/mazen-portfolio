import type { MetadataRoute } from 'next';
export default function manifest(): MetadataRoute.Manifest {
  return { name: 'Mazen Ahmed Omar | Portfolio', short_name: 'Mazen', description: 'Mechatronics engineering student portfolio', start_url: '/', display: 'standalone', background_color: '#070b12', theme_color: '#070b12', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] };
}
