type GuidePlanning = { summary: string; next: { href: string; label: string } }

const guides: Readonly<Partial<Record<string, GuidePlanning>>> = {
  '/tours/k2-base-camp-trek-cost/': {
    summary: 'Our 20-day K2 Base Camp Trek costs US$2,200 per person from Islamabad back to Islamabad. You pay US$660 to confirm your booking and US$1,540 later. The deposit counts towards the trek price. Add your travel to Islamabad and any expenses outside your written quote to estimate the full cost.',
    next: { href: '/tour/k2-base-camp-trek/#itinerary', label: 'See the 20-day itinerary from Islamabad' },
  },
  '/tours/best-k2-base-camp-trek/': {
    summary: 'The K2 Base Camp route starts at Askoli and climbs the Baltoro Glacier to Concordia before a day hike to base camp. Use this guide to see where the trail gains altitude, where the itinerary allows acclimatization and how the return route fits into a 20-day trip from Islamabad.',
    next: { href: '/tour/k2-base-camp-trek/#itenery', label: 'See the guided K2 Base Camp itinerary' },
  },
  '/tours/k2-base-camp-trek-blog/': {
    summary: 'Preparing for the K2 Base Camp trek involves choosing a travel window, building fitness for consecutive walking days and packing for camping on a glacier route. This guide brings together packing, season and difficulty considerations so you can discuss your plans with the local team before requesting a departure.',
    next: { href: '/tour/k2-base-camp-trek/#tour-enquiry', label: 'Ask the Skardu team about a K2 trek departure' },
  },
  '/tours/concordia-k2-trek/': {
    summary: 'Concordia is where the Baltoro and Godwin-Austen glaciers meet in Pakistan’s Karakoram. On the standard K2 Base Camp itinerary, trekkers reach Concordia after Goro II and continue toward the base of K2 on a separate day. This guide describes the approach and the mountains visible along the way.',
    next: { href: '/tours/k2-base-camp-trek-cost/', label: 'Plan your K2 Base Camp trek budget' },
  },
  '/tours/gondogoro-la-trek-blog/': {
    summary: 'Gondogoro La is the pass that lets trekkers leave the K2 Base Camp route toward Hushe Valley. Planning the crossing means understanding how the route changes after Concordia and asking your operator about equipment, guide support and a fallback route. This guide focuses on the crossing itself and preparation for it.',
    next: { href: '/tour/k2-base-camp-trek-and-gondogoro-la-trek/#itenery', label: 'See the K2 Base Camp and Gondogoro La itinerary' },
  },
  '/tours/trango-towers-trek/': {
    summary: 'Trekkers on the Baltoro approach can see the Trango Towers without attempting a technical ascent. This guide describes the walking route and views from the glacier corridor. If your objective is to climb Great Trango Tower or Nameless Tower, use the expedition page to discuss a plan specific to your route.',
    next: { href: '/tour/trango-towers-expedition/', label: 'See the technical Trango Towers expedition' },
  },
  '/tours/snow-lake-biafo-hispar-trek-blog/': {
    summary: 'The Snow Lake traverse connects the Biafo and Hispar glacier systems, crossing Hispar La between the approaches from Askoli and Hispar village. This guide is about preparing for consecutive glacier days, camp logistics and the pass crossing. Check the guided package for the sample route and confirm the dates with the operator.',
    next: { href: '/tour/snow-lake-biafo-hispar-la-trek/#departure', label: 'Check the Snow Lake trek schedule' },
  },
  '/tours/nanga-parbat-base-camp-trek-blog/': {
    summary: 'This guide breaks down walking distance and elevation on the route from Fairy Meadows to Nanga Parbat Base Camp. The guided package splits the approach, base camp visit and return into separate itinerary stages. Compare those stages before deciding how much walking time and acclimatization to discuss with the team.',
    next: { href: '/tour/nanga-parbat-base-camp-trek/#itenery', label: 'See the nine-day Nanga Parbat Base Camp itinerary' },
  },
}

export function planningForGuide(path: string) {
  return guides[path]
}
