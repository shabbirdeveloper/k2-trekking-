import Link from 'next/link'
import { Fragment } from 'react'
import { brand, waMessage } from '../lib/contact'
import { formatDate, guidesByPath, meta, origin, toursByPath } from '../lib/site'
import { cards, mountainRoot, mountainTitle, pages, pageSize, peakByPath, peaks, type Peak, type PeakPhoto } from '../lib/mountains'
import { breadcrumbSnippet, listSnippet, organization } from '../lib/structured-data'
import { JsonLd } from './json-ld'
import { Credit, MountainPhoto } from './mountain-photo'
import { MountainDirectory } from './mountain-directory'

const travel = { title: 'Travel Guides', path: '/blogs/' }
const root = { title: mountainTitle, path: mountainRoot }
const permitOffice = 'https://www.dtsgb.gog.pk/mountaineering'
const regulations = 'https://dtsgb.gog.pk/regulations'
const conservation = 'https://www.cknp.org/karakoram-green-and-clean/'
const featured = ['k2', 'nanga-parbat'].map(slug => peakByPath.get(mountainRoot + slug + '/')!)
const dirTitle = (page: number) => mountainTitle + (page ? ' · Page ' + (page + 1) : '')
const dirPhoto = (page: number) => page ? peaks[page * pageSize].photo : featured[0].extra[0]
const source = (photo: PeakPhoto) => '/mountains/' + photo.asset + '-' + photo.widths.at(-1) + '.webp'

export function mountainMetadata(path: string) {
  const p = peakByPath.get(path)
  if (p) return meta(path, p.seoTitle, p.description, p.photo.asset + '.webp')
  const page = pages.indexOf(path)
  return meta(path, page ? dirTitle(page) + ' | Peak directory' : mountainTitle + ' | Pakistan peak directory',
    'Explore the mountains of Gilgit-Baltistan by range, valley and height. Find photographs, climbing records and trip ideas for Pakistan’s peaks' + (page ? ' on page ' + (page+1) : ' and towers') + '.',
    dirPhoto(page).asset + '.webp')
}

function Breadcrumbs({ path, title }: { path: string; title: string }) {
  const shortName = peakByPath.get(path)?.name ?? title
  const crumbs = [{ title: 'Home', path: '/' }, travel, ...(path === mountainRoot ? [] : [root]), { title, path }]
  return <>
    <nav className="mt-crumbs" aria-label="Breadcrumb">
      {crumbs.slice(0,-1).map(c => <Fragment key={c.path}><Link href={c.path}>{c.title}</Link><span aria-hidden="true">/</span></Fragment>)}
      <span aria-current="page">{shortName}<span className="sr-only">{title.slice(shortName.length)}</span></span>
    </nav>
    <JsonLd value={breadcrumbSnippet(crumbs)} />
  </>
}

function Landscape({ photo, hero = false }: { photo: PeakPhoto; hero?: boolean }) {
  return <figure className="mt-land"><MountainPhoto photo={photo} hero={hero} />
    <figcaption>{photo.alt}. <Credit photo={photo} /></figcaption>
  </figure>
}

export function MountainFeature() {
  return <section className="wrap mt-feature" aria-labelledby="mountain-heading">
    <div className="mt-row"><h2 id="mountain-heading">{mountainTitle}</h2>
      <Link className="text-link" href={mountainRoot}>View all mountains ↗</Link></div>
    <div className="mt-pair">{featured.map(p => <article className="mt-feature-card" key={p.path}>
      <MountainPhoto photo={p.photo} compact />
      <div><p className="mt-label">{p.range} · {p.height.toLocaleString('en-US')} m</p>
      <h3><Link prefetch={false} href={p.path}>{p.name} ↗</Link></h3>
      <p>{p.photo.alt}</p><Credit photo={p.photo} /></div>
    </article>)}</div>
    <details className="mt-index"><summary>All {peaks.length} mountain guides by name</summary>
      <div>{peaks.map(p => <Link key={p.slug} prefetch={false} href={p.path}>{p.name}</Link>)}</div>
    </details>
  </section>
}

export function MountainReturns({ path }: { path: string }) {
  const matches = peaks.filter(p => p.trips.includes(path) || p.regionalTrip === path || p.guides.includes(path))
  if (!matches.length) return null
  return <section className="mt-return"><h2>Mountains in this region</h2>
    <div>{matches.map(p => <Link key={p.path} href={p.path} prefetch={false}>{p.name} guide ↗</Link>)}</div>
  </section>
}

function Directory({ page }: { page: number }) {
  const path = pages[page], title = dirTitle(page), photo = dirPhoto(page)
  const current = cards.slice(page * pageSize, (page+1) * pageSize)
  const list = listSnippet(title, current.map(item => ({ path: item.path, label: item.name })))
  return <>
    <header className="mt-dark"><div className="wrap mt-split">
      <div><Breadcrumbs title={title} path={path} />
        <p className="mt-label">Pakistan · Mountain directory</p>
        <h1>{title}</h1>
        <p>{current.length === 3
          ? `This part of the directory covers ${current[0].name} in ${current[0].valley}, ${current[1].name} in ${current[1].valley} and ${current[2].name} in ${current[2].valley}. Compare each peak’s elevation and valley, then open the guide for photographs, climbing records and notes on the approach. If you know a mountain by a different name, try that spelling in the search box to see matching entries across the full directory.`
          : 'Trace a skyline from the valley floor, compare the approaches and read the accounts of the people who climbed here.'}</p>
      </div>
      <Landscape photo={photo} hero />
    </div></header>
    <MountainDirectory items={cards} page={page} pages={pages} size={pageSize} />
    <JsonLd value={{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, url: origin+path,
      mainEntity: { '@id': origin+path+'#mountains' } }} />
    <JsonLd value={{ ...list, '@id': origin+path+'#mountains' }} />
  </>
}

function Comparison({ k2 }: { k2: boolean }) {
  const columns = k2 ? ['Objective', 'Terrain and time', 'Experience'] : ['Side', 'Access and view', 'Activity and limits']
  const rows = k2 ? [
    ['Base camp trek', '20 days via Askoli and Concordia. Return across Baltoro moraine and ice.', 'Fit multi-day walkers comfortable with rough ground and repeated nights at altitude.'],
    ['Gondogoro La variation', '20 days in the catalogue. Cross steep snow and descend towards Hushe if conditions allow.', 'Prior glacier travel and confidence on fixed lines. Ask about a Baltoro return if the pass closes.'],
    ['K2 summit expedition', '60 days in the catalogue, including approach, acclimatisation and climbing rotations.', 'Experienced high-altitude alpinists with technical rock, ice and independent descent skills.'],
  ] : [
    ['Raikot (Rakhiot)', 'Raikot Bridge, jeep transfer and a walk to Fairy Meadows. Beyal is further up towards the northern glacier.', 'Our nine-day trek uses this side. Check the jeep road and how far beyond Beyal the party can walk.'],
    ['Rupal', 'Astore and Tarashing, towards the great south wall and Herrligkoffer camp.', 'A separate valley trek with stream crossings and moraine. Confirm roads, trail conditions and overnight arrangements.'],
    ['Diamir', 'The western approach from the Chilas side towards the Diamir valley and the Kinshofer face.', 'Remote expedition terrain. Seek current clearance and local advice before arranging transport. No departure offered here.'],
  ]
  return <div className="mt-table"><table>
    <caption>{k2 ? 'Three ways to visit the K2 region' : 'Three approaches to Nanga Parbat'}</caption>
    <thead><tr>{columns.map(c => <th scope="col" key={c}>{c}</th>)}</tr></thead>
    <tbody>{rows.map(([label,terrain,experience]) => <tr key={label}>
      <th scope="row">{label}</th><td>{terrain}</td><td>{experience}</td>
    </tr>)}</tbody>
  </table></div>
}

function RouteNotes({ p }: { p: Peak }) {
  if (p.slug === 'k2') return <>
    <p>From Skardu the road runs through Shigar towards Askoli. The walk follows the Braldu valley past Paiju before the long stages over the Baltoro Glacier. At <Link href="/tours/concordia-k2-trek/">Concordia</Link> the view opens north towards K2. A further walk alongside Broad Peak leads towards the climbers’ camp.</p>
    <Comparison k2 />
    <p>Compare the <Link href="/tours/best-k2-base-camp-trek/">day-by-day route</Link> with the <Link href="/tours/k2-base-camp-trek-cost/">trek budget and inclusions</Link>. Check which transport delays, porter allowances and pass equipment your quote covers.</p>
  </>
  if (p.slug === 'nanga-parbat') return <>
    <Comparison k2={false} />
    <p>Read the <Link href="/tours/nanga-parbat-blog/">northern base camp account</Link> alongside the <Link href="/tours/best-nanga-parbat-base-camp-trek/">Fairy Meadows route guide</Link> to compare a meadow stay with the longer walk beyond Beyal.</p>
  </>
  return <p>Related reading · {p.guides.map((url,i) => <Fragment key={url}>{i > 0 && ' · '}
    <Link href={url} prefetch={false}>{guidesByPath.get(url)!.title}</Link></Fragment>)}</p>
}

function Planning({ p }: { p: Peak }) {
  const related = toursByPath.get(p.regionalTrip)
  const labels: Record<string,string> = {
    '/tour/k2-base-camp-trek/': 'Plan the K2 Base Camp trek',
    '/tour/k2-base-camp-trek-and-gondogoro-la-trek/': 'Explore the Gondogoro La crossing',
    '/tour/k2-expedition-pakistan/': 'Discuss a K2 summit expedition',
    '/tour/nanga-parbat-base-camp-trek/': 'Plan the northern base camp trek',
  }
  return <section id="visiting">
    <h2>Planning a visit to {p.valley}</h2>
    <p>{p.plan}</p>
    <p>{p.access} · Checked <time dateTime={p.checked}>{formatDate(p.checked)}</time></p>
    <p>Check the <a href={permitOffice}>GB mountaineering directory</a> and <a href={regulations}>official tourism regulations</a>. Ask the tourism department which permits apply to your route, dates and nationality. Get written confirmation from your insurer for the activity, altitude and evacuation. Carry waste back out and follow <a href={conservation}>local conservation guidance</a>.</p>
    {p.trips.map(path => {
      const trip = toursByPath.get(path)!
      return <Link className="mt-trip" key={path} href={path} prefetch={false}>
        <span>{labels[path] || trip.title}</span><span>{trip.duration.replace(/ ?days?$/i,'')} days ↗</span>
      </Link>
    })}
    {related && <p>For the wider landscape · <Link href={related.path}>{related.title}</Link>. Check the viewpoint with the team. The trip excludes this summit.</p>}
    <p><Link href="/tours/pakistan-trekking-permit/">Trekking permit guide</Link> · <Link href="/contact-us/#plan">Contact our Skardu team</Link></p>
    {p.slug !== 'sia-kangri' && <a className="button button-orange" href={waMessage('Hello, could you confirm the current access rules and permitted viewpoints for '+p.name+' in the '+p.valley+' area?')}>Ask about {p.name} on WhatsApp ↗</a>}
  </section>
}

export function MountainPage({ path }: { path: string }) {
  const p = peakByPath.get(path)
  if (!p) return <Directory page={pages.indexOf(path)} />
  const season = p.slug === 'sia-kangri' ? 'No public access verified' : p.range === 'Himalaya' ? 'Summer, subject to road and trail conditions' : 'Summer, subject to snow and river levels'
  const facts = [
    ['Elevation', p.height.toLocaleString('en-US')+' m · '+Math.round(p.height / 0.3048).toLocaleString('en-US')+' ft'],
    ['Range',p.range],['Valley',p.valley],['Access town', p.town],['Typical season',season],
  ]
  return <article className="mt-article">
    <header className="mt-dark"><div className="wrap mt-split">
      <div><Breadcrumbs title={p.title} path={p.path} />
        <p className="mt-label">{p.range} · {p.height.toLocaleString('en-US')} m</p>
        <h1>{p.title}</h1>
        <p>{p.intro}</p>
        <div className="mt-author">By <Link href="/about-us/">{brand}</Link> · Revised <time dateTime={p.revised}>{formatDate(p.revised)}</time></div>
      </div>
      <Landscape photo={p.photo} hero />
    </div></header>
    <div className="wrap mt-body">
      <aside><h2>{p.name}</h2>
        <dl>{facts.map(([k,v]) => <div key={k}><dt>{k}</dt><dd>{k === 'Elevation' ? <a href={p.heightSource}>{v}</a> : v}</dd></div>)}</dl>
        <nav aria-label="Guide contents">{['Landscape','Approach','Climbing','Visiting','Questions','Sources'].map(label =>
          <a key={label} href={'#'+label.toLowerCase()}>{label}</a>)}</nav>
      </aside>
      <div className="mt-story">
        <section id="landscape"><h2>{p.location}</h2>
          <p>{p.landscape}</p><p>Also recorded as {p.aliases.join(', ')}.</p>
          {p.elevationNote && <p>{p.elevationNote}</p>}
          {p.extra.slice(0,1).map(photo => <Landscape key={photo.asset} photo={photo} />)}
        </section>
        <section id="approach"><h2>Approaches and views of {p.name}</h2>
          {p.slug !== 'sia-kangri' && <p>{approaches[p.region]}</p>}
          <RouteNotes p={p} />
        </section>
        <section id="climbing"><h2>Climbing history of {p.name}</h2><p>{p.climb} <a href={p.sources[0].url}>Climbing record ↗</a></p>
          {p.extra.slice(1).map(photo => <Landscape key={photo.asset} photo={photo} />)}
        </section>
        <Planning p={p} />
        <section id="questions"><h2>{p.faq.question}</h2><p>{p.faq.answer}</p></section>
        <section id="sources"><h2>Sources and further reading</h2>
          <ul>{p.sources.map(s => <li key={s.url}><a href={s.url}>{s.label}</a></li>)}</ul>
        </section>
        <section><h2>Nearby mountains</h2>
          {p.nearby.map(slug => {
            const other = peakByPath.get(mountainRoot+slug+'/')!
            return <Link className="mt-trip" href={other.path} key={slug} prefetch={false}>{other.name}<span>{other.height.toLocaleString('en-US')} m ↗</span></Link>
          })}
          <Link className="text-link" href={mountainRoot}>View all mountains ↗</Link>
        </section>
      </div>
    </div>
    <JsonLd value={{ '@context':'https://schema.org', '@type':'Article', headline:p.title, description:p.description,
      mainEntityOfPage:origin+path, url:origin+path, dateModified:p.revised, inLanguage:'en',
      author:{ '@type':'Organization', name:brand, url:origin+'/about-us/' }, publisher:{ '@id':organization['@id'] },
      about:{ '@type':'Mountain', name:p.name, alternateName:p.aliases },
      image:[p.photo,...p.extra].map(photo => ({ '@type':'ImageObject' as const, contentUrl:origin+source(photo),
        caption:photo.alt, creditText:photo.credit, license:photo.licenseUrl, isBasedOn:photo.source })),
      citation:p.sources.map(s => s.url) }} />
  </article>
}

const approaches: Record<string,string> = {
  bal:'Travel from Skardu towards Askoli is followed by a multi-day camping trek. Expect long stages over loose rock on ice, several nights at altitude and limited options for resupply. Discuss acclimatisation days before booking onward transport.',
  tra:'The Braldu walk from Askoli leads towards the snout of the Baltoro. The approach takes several days on rough paths and moraine. Allow for bridge changes and arrange porter support before leaving Skardu.',
  gas:'From Skardu, most parties stage through Askoli and walk for days on the debris of the Baltoro. Beyond Concordia the distances on glacial ice increase. Confirm the exact permitted turnaround and plan for delays at altitude.',
  hus:'Road access from Khaplu leads into Hushe. Mountain views begin in the valley. Travel into the upper basins adds multiple days of walking, camps on moraine and potentially roped glacier travel.',
  bia:'Arrange transport and porters in Skardu before travelling to Askoli. The Biafo journey includes long days over moraine and crevassed ice. A supported glacier team and spare weather days are essential for the upper basin.',
  aru:'From Skardu, confirm the road through Shigar towards Arandu. Multi-day approaches along Chogo Lungma involve unstable moraine and stream crossings before the higher snowfields.',
  ra:'From the Indus road near Chilas, arrange local transport for the Raikot Bridge approach. Walking through the forest leads to meadow views. The higher moraine adds altitude and rough, exposed ground.',
  rup:'Check transport from Astore to Tarashing. The approach into the upper Rupal Valley combines pasture, lateral moraine and seasonal stream crossings. Plan overnight stops with a local team.',
  nag:'Gilgit is a useful transport hub for the Nagar valleys. A road stop and an overnight pasture walk require different plans. Confirm the correct village before arranging a vehicle and a local walking guide.',
  har:'Ask in Gilgit about the current roadhead for the Kutwal approach. The multi-day walk gains height through forest and pasture. Beyond the lake, glacial debris and steep slopes require a fresh assessment.',
  hun:'Base a valley visit in Karimabad. Allow for several changes of light across the Hunza River. Upper paths beyond the cultivated terraces can be steep and affected by rockfall or damaged water channels.',
  bat:'Passu is a practical stop on the Karakoram Highway. Longer journeys beside the ice require local advice about changing moraine paths, seasonal water and supplies for overnight camps.',
  his:'From Nagar, check road access towards Hispar village before arranging porters. Journeys up the glacier take multiple days over moraine and moving ice. Crossing tributary glaciers can add long detours.',
  shi:'Start transport enquiries in Passu. Check whether the narrow road to Shimshal is open, then discuss the separate multi-day walk to the glacier concerned. Build in spare days for water levels and altitude.',
}
