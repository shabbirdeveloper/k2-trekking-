import path from 'node:path'
import sharp from 'sharp'

// A single static masthead keeps the logo legible in clients without CSS backgrounds.
export async function enquiryBanner(project, logo) {
  const root = path.join(project, 'public')
  const mark = await sharp(path.join(root, logo)).resize(220).png().toBuffer()
  const mountain = await sharp(path.join(root, 'media/k2-base-camp-trek-1a08be2f4a.webp'))
    .resize(890).extract({ left:0, top:0, width:890, height:308 }).jpeg({ quality:94 }).toBuffer()
  const fade = Buffer.from(`<svg width="1200" height="308" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="fade">
      <stop offset=".26" stop-color="#0b202c"/>
      <stop offset=".62" stop-color="#0b202c" stop-opacity="0"/>
    </linearGradient></defs>
    <rect width="1200" height="308" fill="url(#fade)"/>
  </svg>`)
  await sharp({create:{ width:1200, height:308, channels:3, background:'#0b202c' }})
    .composite([{input:mountain, left:310, top:0}, {input:fade}, {input:mark, left:88, top:74}])
    .jpeg({ quality:87, mozjpeg:true }).toFile(path.join(root, 'social', 'enquiry-header.jpg'))
}
