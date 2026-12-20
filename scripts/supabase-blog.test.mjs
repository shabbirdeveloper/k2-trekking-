import test from 'node:test'
import assert from 'node:assert/strict'
import { publishedGuides } from './supabase-blog.mjs'

const env = { NEXT_PUBLIC_SUPABASE_URL: 'https://test.supabase.co', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fixture' }
const row = { slug: 'field-note', title: 'A day in Hunza', seo_title:'A day in Hunza', description:'Local notes',
  published_at:'2024-06-01T12:00:00Z', updated_at:'2024-06-02T12:00:00Z', body:'One walk.\n\n## The view\n\n<script>unsafe</script>' }
const response = (fields = {}) => async () => Response.json([{ ...row, ...fields }])

test('offline builds preserve the existing blog and never call Supabase', async () => {
  assert.deepEqual(await publishedGuides({}, [], () => assert.fail()), [])
  await assert.rejects(publishedGuides({ ...env, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'sb_secret_example' }, []))
})
test('published posts get a trailing slash, dated metadata, safe text and headings', async () => {
  const [post] = await publishedGuides(env, [], async (url, init) => {
    assert.equal(url.pathname, '/rest/v1/k2_blog_posts')
    assert.match(url.searchParams.get('published_at'), /^lte\./)
    assert.equal(init.headers.apikey, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
    return response()()
  })
  assert.equal(post.path, '/blogs/field-note/')
  assert.equal(post.modified, '2024-06-02')
  assert.equal(post.content, '<p>One walk.</p>\n<h2>The view</h2>\n<p>&lt;script&gt;unsafe&lt;/script&gt;</p>')
})
test('reject unsafe paths, drafts, future posts and unavailable sources', async () => {
  for (const invalid of [{ slug:'mountains' }, { slug:'../draft' }, { published_at:null }, { published_at:'2999-01-01' }])
    await assert.rejects(publishedGuides(env, [], response(invalid)))
  await assert.rejects(publishedGuides(env, [], async () => new Response('', {status:403})))
})
