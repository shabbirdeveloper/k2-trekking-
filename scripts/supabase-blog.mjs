// Fetch only public articles at build time. Keep the exported HTML usable without a runtime database.
const escapeText = value => value.replaceAll('&', '&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const day = value => new Date(value).toISOString().slice(0,10)

export async function publishedGuides(env, paths, request = fetch) {
  const base = env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '')
  const apikey = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!base && !apikey) return []
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base || '') || !apikey?.startsWith('sb_publishable_')) {
    throw new Error('Set both the Supabase Project URL and its publishable key. Do not use a secret key.')
  }
  const articles = []
  const used = new Set(paths)
  for (;;) {
    const url = new URL('/rest/v1/k2_blog_posts', base)
    url.search = new URLSearchParams({
      select:'slug,title,seo_title,description,body,image,published_at,updated_at',
      published_at:'lte.'+new Date().toISOString(), order:'published_at.desc,slug.asc',
      limit:'100', offset:String(articles.length),
    }).toString()
    const response = await request(url, { headers:{ apikey }, redirect:'error', signal:AbortSignal.timeout(15000) })
    if (!response.ok) throw new Error('Blog sync failed with HTTP '+response.status+'. Check Supabase URL, key, migration and RLS.')
    const rows = await response.json()
    if (!rows.length) break
    for (const row of rows) {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.slug) || !row.published_at ||
        !Number.isFinite(Date.parse(row.published_at)) || Date.parse(row.published_at) > Date.now())
        throw new Error('Unexpected unpublished or invalid article returned. Check blog permissions.')
      const path = '/blogs/'+row.slug+'/'
      if (used.has(path) || ['mountains','page'].includes(row.slug)) throw new Error('Conflicting article path '+path)
      used.add(path)
      const paragraphs = row.body.trim().split(/\r?\n\s*\r?\n/).map(s => s.trim())
      const content = paragraphs.map((s,i) => i && s.startsWith('## ') ?
        '<h2>'+escapeText(s.slice(3))+'</h2>' : '<p>'+escapeText(s)+'</p>').join('\n')
      articles.push({ path, title:row.title, seoTitle:row.seo_title, description:row.description,
        content, toc:[], image:row.image || '/media/karakoram-hero.webp',
        date:day(row.published_at), modified:day(Math.max(Date.parse(row.published_at), Date.parse(row.updated_at))) })
    }
    if (rows.length < 100) break
  }
  return articles
}
