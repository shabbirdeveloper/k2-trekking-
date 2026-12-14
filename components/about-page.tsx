import Link from 'next/link'
import { site } from '../lib/site'
import { LocationIcon } from './contact-icons'
import { PageBanner } from './page-banner'
import { StoryGallery } from './story-gallery'
import { Arrow, PhotoImage } from './ui'

const storyPhotos = [
  {
    src: site.homepage.founderGallery[0].src,
    alt: 'Ali Abbas pointing out a route through a mountain valley',
    title: 'Ali Abbas',
    caption: 'Founder & owner',
  },
  {
    src: '/media/ali-camp-af7de3a945.webp',
    alt: 'A trekking group with walking poles on a rocky mountain trail',
    title: 'On the trail',
    caption: 'Trekking in the Karakoram',
  },
  {
    src: '/media/concordia-camp-karakoram-831f0910ea.webp',
    alt: 'Pack animals and tents in the snow below the peaks at Concordia',
    title: 'Camp at Concordia',
    caption: 'K2 Base Camp trek',
  },
  {
    src: '/media/walking-on-glacier-in-the-karakoram-8a8f818567.webp',
    alt: 'A line of trekkers crossing the sunlit glacier at Snow Lake',
    title: 'Crossing Snow Lake',
    caption: 'Biafo and Hispar glaciers',
  },
]

export function AboutPage({ path, title, description }: { path: string; title: string; description: string }) {
  return (
    <div className="about-page">
      <PageBanner path={path} title={title} description={description} image="/media/walking-towards-urdukas-to-goro-ii-9a5f3971ba.webp">
        <div className="about-trail">
          <a href="#our-story">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 4v16m-7-7 7 7 7-7" /></svg>
            Our story
          </a>
          <span><LocationIcon />Baltoro Glacier, Pakistan</span>
        </div>
      </PageBanner>

      <section className="wrap about-split" id="our-story" aria-labelledby="story-heading">
        <div className="about-copy">
          <p className="about-kicker">
            <svg aria-hidden="true" viewBox="0 0 48 24">
              <path d="m1 22 12-14 5 6L28 2l18 20M12 22l6-8m4-5 5 2 3-3 5 2" />
            </svg>
            Our story
          </p>
          <h2 id="story-heading">At home in the Karakoram</h2>
          <p>Our founder, <strong>Ali Abbas</strong>, grew up in Gilgit-Baltistan. For more than a decade, he’s guided trekkers across the Baltoro Glacier, through Concordia and on to <Link href="/tour/k2-base-camp-trek/">K2 Base Camp</Link>.</p>
          <p>A family visiting Hunza and a climbing team heading for Spantik need different itineraries. From our office in Skardu, we work out the route and pace with you, then arrange permits, transport, accommodation and meals.</p>
          <dl className="about-stats" aria-label="Ali Abbas in numbers">
            <div><dt>Years guiding</dt><dd>10+</dd></div>
            <div><dt>International trekkers</dt><dd>100+</dd></div>
            <div><dt>Khosar Gang summits</dt><dd>2</dd></div>
          </dl>
        </div>
        <StoryGallery photos={storyPhotos} />
      </section>

      <section className="toned" aria-labelledby="community-heading">
        <div className="wrap about-split">
          <PhotoImage className="about-valley" src="/media/during-snow-lake-trek-b887efcad3.webp" alt="Terraced fields and homes on the mountainside along the Snow Lake trek" />
          <div className="about-copy">
            <p className="about-kicker">Beyond the trail</p>
            <h2 id="community-heading">Our work in Shigar Valley</h2>
            <div className="about-project">
              <svg aria-hidden="true" viewBox="0 0 32 32">
                <path d="M16 9C12 6 7 6 2 7v18c5-1 10-1 14 2 4-3 9-3 14-2V7c-5-1-10-1-14 2Zm0 0v18M6 12c2-.3 4-.1 6 1m-6 4c2-.3 4-.1 6 1m8-5c2-1.1 4-1.3 6-1m-6 6c2-1.1 4-1.3 6-1" />
              </svg>
              <div>
                <h3>Teach a Girl</h3>
                <p>Our aim is to support a girl’s education for every international trekker who joins us. We sponsor four women who teach in local primary schools and fund 40 scholarships a year for children in the valley. You can visit a school while in Shigar.</p>
              </div>
            </div>
            <div className="about-project">
              <svg aria-hidden="true" viewBox="0 0 32 32">
                <path d="M5 28h22M16 28V17l7-7m-7 7c-1-8 4-13 13-13 0 9-4 14-13 13Zm0 5c-9 1-13-4-13-12 8 0 13 4 13 12ZM9 16l7 6" />
              </svg>
              <div>
                <h3>Growing local orchards</h3>
                <p>Each year we supply saplings to families in Shigar. Through the Ten Billion Trees Tsunami Programme, we’ve helped turn bare ground into orchards. Ask our team how you can contribute.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap about-invite" aria-labelledby="about-invite-heading">
        <div>
          <h2 id="about-invite-heading">Plan a trip with us</h2>
          <p>Ask our Skardu team about treks, climbs, river rafting and cultural tours.</p>
        </div>
        <div className="button-row">
          <Link className="button button-orange" href="/contact-us/#plan">Contact our team <Arrow /></Link>
          <Link className="button button-outline" href="/tour/">Explore trips <Arrow /></Link>
        </div>
      </section>
    </div>
  )
}
