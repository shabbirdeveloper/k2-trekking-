// Locally authored article. Keep the route reserved when syncing the Supabase feed.
const sections = [
  {
    id: 'getting-there',
    title: 'From Skardu to the trailhead',
    body: `
      <p>Leave <a href="/tours/skardu-travel-guide/">Skardu</a> by road for Khaplu, then follow the <a href="/tours/hushe-valley-trek/">Hushe Valley</a> road to Kanday. You may see the village written as Kande on an itinerary. This is where you leave the vehicle and turn into the side valley on foot.</p>
      <p>If you have a spare night, spend it in Khaplu before the walk. That splits the drive and gives you time to meet your guide, check what the porters will carry and agree on a pickup point for the return. Count travel to and from Skardu separately from your days on the trail.</p>`,
  },
  {
    id: 'walking-route',
    title: 'Four days on the Nangma trail',
    body: `
      <p>This sample route gives you three nights under canvas. The camp heights are approximate and the actual stops depend on local conditions.</p>
      <div class="nangma-stages">
        <ol>
          <li><strong>Kanday to Mingulo Broq</strong>Climb from the village towards the first pasture at about 3,500 m. The initial ascent is the steepest part of the approach. Leave time to settle into camp.</li>
          <li><strong>Mingulo Broq to Nangma meadows</strong>Follow the valley into the open grassland at roughly 3,950 m. Look up from the pasture to see how abruptly the granite walls rise above it.</li>
          <li><strong>A day below Amin Brakk</strong>Keep the tents in place. Spend the day among the meadows or, if conditions allow, walk towards Amin Brakk Base Camp and return to the same camp.</li>
          <li><strong>Return to Kanday</strong>Retrace the route through Mingulo Broq. Allow time for the descent and meet your driver back in the village for the road to Khaplu.</li>
        </ol>
        <figure>
          <img src="/media/nangma-valley-meadow.webp" alt="Livestock grazing in a green Nangma meadow beneath a sheer granite wall and snow-covered peaks" />
          <figcaption>Summer in <a href="https://commons.wikimedia.org/wiki/File:Nangma_Valley_Gilgit_Baltistan.jpg">Nangma Valley</a> by Masab1989. WebP version under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</figcaption>
        </figure>
      </div>
      <p><strong>Only three walking days?</strong> Return from the meadows on day three. Keeping the two approach stages gives you a night at each camp. If photographing the towers is your priority, a second night in the meadows gives you another chance at clear morning light.</p>`,
  },
  {
    id: 'season-and-difficulty',
    title: 'When to go and how hard it is',
    body: `
      <p>June to September is the usual window for this trek. Before setting out, check the road to Kanday, the stream crossings and any remaining snow with a guide in the valley. A clear day in Skardu tells you little about conditions above the meadows.</p>
      <p>The main walk involves a sustained climb and camping at altitude. The distance between camps can look short on a map, especially on the second day, but you still gain roughly 450 m between the two sleeping spots. Allow time to acclimatise before the trek and discuss the pace with your guide.</p>
      <p>Pack a warm layer for camp, a waterproof shell, broken-in walking shoes and a headlamp. Check who supplies the tent, sleeping mat and sleeping bag before you pack. Carry your rubbish back to Kanday and keep clear of grazing animals.</p>`,
  },
  {
    id: 'frequently-asked-questions',
    title: 'Frequently asked questions',
    body: `
      <div>
        <h3>Do I need climbing skills for the Nangma Valley trek?</h3>
        <p>The walk to the meadows requires hiking fitness and comfort on uneven trails. Climbing the granite walls of Amin Brakk is a separate technical undertaking.</p>
        <h3>How high is the optional Amin Brakk hike?</h3>
        <p>Some itineraries reach roughly 4,500 m. Ask which point your guide means by base camp and how long the return walk will take. You can stay at the meadow camp and still see the surrounding towers.</p>
        <h3>Is this the route to K2 Base Camp?</h3>
        <p>No. Nangma is a side valley reached from Kanday. The <a href="/tour/k2-base-camp-trek/">K2 Base Camp trek</a> follows the Baltoro Glacier to Concordia and continues towards K2.</p>
        <h3>How much does a Nangma Valley trek cost?</h3>
        <p>Ask for a quote based on your group size, dates and number of nights. Compare the same starting point and check whether the price includes the return vehicle, guide, porter allowance, tents, meals and local fees.</p>
      </div>`,
  },
  {
    id: 'trip-planning',
    title: 'Plan your trek from Skardu',
    body: `
      <p>Review the <a href="/tours/pakistan-trekking-permit/">Pakistan trekking permit guide</a> and confirm current requirements for your nationality and exact route. When you <a href="/contact-us/">contact our Skardu team</a>, include your arrival date, group size and whether you want the extra day below Amin Brakk.</p>
      <p><small>Route references include the <a href="https://www.himalayanholidays.com.pk/programs/nangma-valley/">Himalayan Holidays itinerary</a> and <a href="https://www.exploria.pk/tour/nangma-valley-trek/">Exploria’s camp and elevation notes</a>.</small></p>
      <p><small>Cover photograph of <a href="https://commons.wikimedia.org/wiki/File:Kanday_Village_near_Hushe_Valley.jpg">Kanday village</a> by <a href="https://www.facebook.com/Flicks.by.Rizwan">Flicks by Rizwan</a>. Converted to WebP and framed for the banner. The cover and social preview use <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.</small></p>`,
  },
]

export default {
  path: '/blogs/nangma-valley/',
  title: 'Nangma Valley Trek in Pakistan',
  seoTitle: 'Nangma Valley Trek in Pakistan | Route, Camps and Season',
  description: 'Plan the Nangma Valley trek from Skardu via Khaplu and Kanday. Compare three or four walking days, meadow camps and the optional Amin Brakk Base Camp hike.',
  image: '/media/kanday-village-nangma-valley.webp',
  date: '2026-12-20',
  modified: '2026-12-20',
  toc: sections.map(({ id, title }) => ({ id, title })),
  content: [
    '<p>The Nangma Valley trek starts at Kanday in Gilgit-Baltistan and takes three to four walking days. The trail climbs through Mingulo Broq to a meadow beneath the granite towers of the Karakoram. A fourth day lets you explore towards Amin Brakk Base Camp without moving your tent.</p>',
    ...sections.map(({ id, title, body }) => `<h2 id="${id}">${title}</h2>${body}`),
  ].join('\n'),
}
