import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import { load } from 'cheerio'
import sharp from 'sharp'

const read = f => readFile(f,'utf8')
const peaks = JSON.parse(await read('content/mountains.json')).filter(p => p.status === 'published')
const root = '/blogs/mountains/'
const origin = 'https://www.k2trekkingandexpedition.com'
const page = async path => load(await read('out'+path+'index.html'))
const library = await page('/blogs/')
const sitemap = load(await read('out/sitemap.xml'), {xml:true})
const urls = sitemap('loc').toArray().map(el => sitemap(el).text())
const links = new Set(), images = new Set(), texts = new Set()
const graph = $ => $('script[type="application/ld+json"]').toArray().map(el => JSON.parse($(el).html()))
const dirs = (await page(root))('.mt-pages a').toArray().map(a => a.attribs.href)
assert.equal(dirs[0],root)
assert.equal(library('.mt-feature-card').length,2)
assert.equal(library('.guide-library a').length,40+JSON.parse(await read('content/generated-blog-posts.json')).length)
const listed = []
for(const d of dirs){
  const $ = await page(d)
  const entries = $('.mt-card h2 a').toArray().map(el=>el.attribs.href)
  assert(entries.length && graph($).some(x => x['@type']==='CollectionPage'))
  const list = graph($).find(x => x['@type']==='ItemList')
  assert.deepEqual(list.itemListElement.map(x=>x.url),entries.map(url=>origin+url))
  assert.equal(list.numberOfItems,entries.length)
  assert.equal($('.mt-pages [aria-current=page]').attr('href'),d)
  assert($('.mt-card img').toArray().every(el=>+el.attribs.width<=860))
  listed.push(...entries)
}
assert.deepEqual(listed,peaks.map(p=>root+p.slug+'/').sort((a,b)=>{
 const get=url=>peaks.find(p=>root+p.slug+'/'===url).name
 return get(a).localeCompare(get(b),'en',{numeric:true})
}))
assert.equal(new Set(peaks.map(x=>x.id)).size,peaks.length)
assert.equal(new Set(listed).size,peaks.length)
for(const p of peaks){
 const path=root+p.slug+'/'
 const $=await page(path)
 assert.equal($('h1').text(),p.title)
 assert.equal(library('.mt-index a[href="'+path+'"]').length,1,path)
 const article=graph($).filter(n=>n['@type']==='Article')
 assert.equal(article.length,1)
 assert.equal(article[0].headline,p.title)
 assert.equal(article[0].dateModified,p.revised)
 assert.deepEqual(graph($).find(x=>x['@type']==='BreadcrumbList').itemListElement.map(x=>x.item),['/','/blogs/',root,path].map(s=>origin+s))
 assert.equal($('meta[property="article:modified_time"]').attr('content'),p.revised)
 assert.equal($('link[rel=canonical]').attr('href'),origin+path)
 const entry=sitemap('url').toArray().find(el=>sitemap(el).find('loc').text()===origin+path)
 assert(entry)
 assert.equal(sitemap(entry).find('lastmod').text().slice(0,10),p.revised)
 for(const t of [p.intro,p.climb,p.plan,p.landscape,p.faq.answer]){
  assert(!texts.has(t),p.name+' duplicate copy')
  texts.add(t)
  assert($('main').text().includes(t),p.name)
 }
 for(const photo of [p.photo,...p.extra]){
  assert(photo.credit && photo.license && photo.original && photo.alt)
  assert($('main a').toArray().some(a=>a.attribs.href===photo.source))
  for(const width of photo.widths){
   const url='/mountains/'+photo.asset+'-'+width+'.webp'
   const metadata=await sharp('out'+url).metadata()
   assert.equal(metadata.width,width)
   assert.equal(metadata.format,'webp')
   assert((await stat('out'+url)).size < 1e6)
   assert($('source').toArray().some(a=>a.attribs.srcset.includes(url+' '+width+'w')))
   images.add(url)
  }
 }
 assert.equal($('.mt-dark img').attr('fetchpriority'),'high')
 for(const ref of [...p.trips, ...p.guides, p.regionalTrip].filter(Boolean)){
   const dest=await page(ref)
   assert(dest('.mt-return a[href="'+path+'"]').length,ref+' missing return link '+path)
 }
 for(const a of $('main a[href^="https://"]').toArray()){
   const url=new URL(a.attribs.href)
   if(url.hostname!=='wa.me' && url.origin!==origin) links.add(url.origin+url.pathname+url.search)
 }
}
const dirsOnDisk=(await readdir('out/blogs/mountains',{withFileTypes:true})).filter(d=>d.isDirectory()&& !d.name.startsWith('_') && d.name!=='page')
assert.deepEqual(dirsOnDisk.map(d=>d.name).sort(),peaks.map(p=>p.slug).sort())
assert.equal(urls.filter(u=>u.startsWith(origin+root)).length,peaks.length+dirs.length)
console.log(peaks.length,'mountain guides,',dirs.length,'listings,',texts.size,'unique editorial blocks,',images.size,'WebP variants,',links.size,'external destinations.')
if(process.argv.includes('--external')){
 let ok=0, redirected=0, pending=[...links],fail=[]
 async function worker(){
  while(pending.length){
   const url=pending.shift()
   try {
    const headers=url.endsWith('.pdf') ? {Range:'bytes=0-1023'} : {}
    const r=await fetch(url,{headers:{...headers,'User-Agent':'K2MountainGuides/1.0 (https://www.k2trekkingandexpedition.com/; reference checks)'},signal:AbortSignal.timeout(22000)})
    await r.body?.cancel()
    if(!r.ok)throw Error(String(r.status))
    if(r.redirected){redirected++; console.log('redirect',url,r.url)}
    ok++
   }catch(error){fail.push([url,error.cause?.code||error.message])}
   await new Promise(r=>setTimeout(r,450))
  }
 }
 await Promise.all([worker(),worker(),worker()])
 console.log({ok,redirected,fail})
 if (fail.length) process.exitCode=1
}
