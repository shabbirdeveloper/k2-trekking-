import type { Tour } from '../lib/site'

// Short labels and single-photo covers for the grid. Keep the full title searchable.
const cards: Record<string, { label?: string; photo?: string }> = {
  '/tour/hunza-valley/': { photo: '/media/h7-08427977f5.webp' },
  '/tour/kutwal-lake-trek-haramosh-valley-07-days/': { label: 'Kutwal Lake Trek' },
  '/tour/gasherbrum-i-expedition-8080-m/': { label: 'Gasherbrum I Expedition' },
  '/tour/naran-kaghan/': { label: 'Naran & Kaghan', photo: '/media/1-ab94d6918b.webp' },
  '/tour/k2-expedition-pakistan/': { label: 'K2 Summit Expedition', photo: '/media/k2-mountain-8611m-72b0917a9e.webp' },
  '/tour/laila-peak-expedition/': { label: 'Laila Peak Expedition' },
  '/tour/gasherbrum-ii-expedition8035-m/': { label: 'Gasherbrum II Expedition' },
  '/tour/barah-broq-moses-peak-trek-5800m/': { label: 'Barah Broq & Moses Peak Trek' },
  '/tour/thalay-la-trek/': { label: 'Thalay La Trek', photo: '/media/snow-lake-biafo-hispar-la-trek-pakistan-6d22141aa5.webp' },
  '/tour/nanga-parbat-base-camp-trek/': { label: 'Nanga Parbat Base Camp Trek' },
  '/tour/k2-base-camp-trek-and-gondogoro-la-trek/': { label: 'K2 Base Camp & Gondogoro La', photo: '/media/top-gg-la-578d840fd2.webp' },
  '/tour/pastore-peak-expedition/': { label: 'K2 Base Camp & Pastoro Peak' },
  '/tour/snow-lake-biafo-hispar-la-trek/': { label: 'Snow Lake & Hispar La Trek', photo: '/media/walking-on-glacier-in-the-karakoram-8a8f818567.webp' },
  '/tour/spantik-base-camp-trek/': { label: 'Spantik Base Camp Trek', photo: '/media/spantik-base-camp-087f3cb706.webp' },
}

export function destinationCard({ path, title, description, category, price, duration, image }: Tour) {
  const card = cards[path]
  return { path, title, description, category, price, duration, image: card?.photo ?? image, label: card?.label ?? title }
}
