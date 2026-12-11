export const brand = 'K2 Trekking & Expedition'
export const telephone = '+923428394603'
export const phoneLabel = '+92 342 8394603'
export const email = 'info@k2trekkingandexpedition.com'
export const location = 'Shop No. 3, Thasang Market, Hussaini Chowk, Skardu 16100, Gilgit-Baltistan, Pakistan'
export const maps = 'https://www.google.com/maps/search/?api=1&query=35.2980215%2C75.5589314'
export const whatsapp = 'https://wa.me/923428394603'
export const hero = '/media/karakoram-hero.webp'

export function waMessage(message: string) {
  return `${whatsapp}?text=${encodeURIComponent(message)}`
}
