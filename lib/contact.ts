export const brand = 'K2 Trekking & Expedition'
export const telephone = '+923428394603'
export const phoneLabel = '+92 342 8394603'
export const email = 'info@k2trekkingandexpedition.com'
export const office = {
  street: 'Shop No. 3, Thasang Market, Hussaini Chowk',
  city: 'Skardu',
  postalCode: '16100',
  region: 'Gilgit-Baltistan',
  country: 'Pakistan',
  latitude: 35.2980215,
  longitude: 75.5589314,
}
export const location = `${office.street}, ${office.city} ${office.postalCode}, ${office.region}, ${office.country}`
export const maps = `https://www.google.com/maps/search/?api=1&query=${office.latitude}%2C${office.longitude}`
export const whatsapp = 'https://wa.me/923428394603'
export const facebook = 'https://www.facebook.com/profile.php?id=61557685003752'
export const instagram = 'https://www.instagram.com/k2trekkingandexpedition'
export const hero = '/media/karakoram-hero.webp'

export function waMessage(message: string) {
  return `${whatsapp}?text=${encodeURIComponent(message)}`
}
