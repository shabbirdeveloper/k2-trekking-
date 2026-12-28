import type { FAQ } from '../lib/site'

type TourPlanning = {
  summary: string
  guides: readonly string[]
  faq: readonly FAQ[]
  scheduleNote?: string
}

const planning: Readonly<Partial<Record<string, TourPlanning>>> = {
  'barah-broq-moses-peak-trek-5800m': {
    summary: 'The Barah Broq Moses Peak trip is a nine-day itinerary that begins and ends in Skardu. After driving to Barah Village, the group hikes to Barah Broq and Moses Peak Base Camp. The itinerary sets aside a day for acclimatization before the planned summit attempt, then retraces the approach to Barah.',
    guides: ['/tours/barah-broq-trek-blog/', '/tours/skardu-travel-guide/'],
    faq: [
      { question: 'Where does the Barah Broq trek start?', answer: 'The trip starts in Skardu. The trekking portion begins in Barah Village after the road transfer on day two.' },
      { question: 'Does the itinerary include a Moses Peak summit attempt?', answer: 'Yes. The published itinerary schedules a summit attempt after an acclimatization day at base camp. Ask the team about prerequisites and equipment for your departure.' },
    ],
  },
  'broad-peak-expedition': {
    summary: 'The Broad Peak expedition starts in Islamabad and approaches the mountain from Skardu by way of Askole, the Baltoro Glacier and Concordia. The itinerary separates the approach trek from acclimatization and climbing rotations. For a trip proposal, ask the Skardu team to specify base camp support, higher-camp services and contingency days.',
    guides: ['/tours/broad-peak-tour-blog/', '/tours/baltoro-glacier-trek/', '/tours/pakistan-trekking-permit/'],
    faq: [
      { question: 'How do climbers reach Broad Peak Base Camp?', answer: 'The scheduled approach goes from Skardu to Askole, then treks through Paiju, Urdukas and Concordia. Broad Peak Base Camp is the day 11 stop in the sample plan.' },
      { question: 'What should I confirm before booking Broad Peak?', answer: 'Ask for the climbing and acclimatization schedule, the number of reserve days and a written breakdown of which services extend above base camp.' },
    ],
  },
  'gasherbrum-i-expedition-8080-m': {
    summary: 'The Gasherbrum I expedition approaches Hidden Peak through the Baltoro Glacier in Pakistan’s Karakoram. The sample plan travels from Islamabad through Skardu and Askole to Concordia and Gasherbrum I Base Camp. The package overview describes the Japanese Couloir as the proposed climbing route. Ask for the route and support confirmed for your team.',
    guides: ['/tours/baltoro-glacier-trek/', '/tours/pakistan-trekking-permit/'],
    faq: [
      { question: 'Which route is listed for the Gasherbrum I climb?', answer: 'The package lists the Japanese Couloir, commonly referred to in the trip overview as the Normal Route. Ask the expedition team to confirm the route planned for your departure.' },
      { question: 'Where do the Gasherbrum I and II itineraries diverge?', answer: 'Both sample approaches use the Baltoro Glacier and Concordia. The packages lead to separate base camps and summit objectives, so review the climbing plan and quote for the peak you intend to climb.' },
    ],
  },
  'gasherbrum-ii-expedition8035-m': {
    summary: 'The Gasherbrum II expedition uses Skardu to prepare for the trek through Askole, the Baltoro Glacier and Concordia to Gasherbrum II Base Camp. The sample plan includes acclimatization, climbing rotations and a return via Askole. Ask which days are reserved for weather and which services the expedition team provides above base camp.',
    scheduleNote: 'The package lists 45 days and the sample itinerary adds five buffer days. Confirm the full trip window before arranging flights.',
    guides: ['/tours/baltoro-glacier-trek/', '/tours/pakistan-trekking-permit/'],
    faq: [
      { question: 'Where does the trek to Gasherbrum II Base Camp begin?', answer: 'The approach trek begins at Askole after preparation in Skardu. It passes Paiyu, Urdukas, Goro II and Concordia before reaching Gasherbrum II Base Camp.' },
      { question: 'Are there weather buffer days for Gasherbrum II?', answer: 'The sample plan shows days 46–50 as buffer days, after the return to Islamabad. Confirm the full trip window and reserve-day arrangements with the team before booking.' },
    ],
  },
  'hunza-valley': {
    summary: 'The six-day Hunza Valley tour costs US$1,150–1,300 depending on your travel dates. The road trip starts and ends in Islamabad, with an overnight stop in Naran or Chilas in each direction. In Hunza, you can explore historic forts, visit Attabad Lake and see the mountains around Passu.',
    guides: ['/tours/hunza-valley-tour/', '/tours/hunza-valley-tour-blog/', '/tours/best-time-to-visit-pakistan/'],
    faq: [
      { question: 'Where does the six-day Hunza Valley tour start and finish?', answer: 'It starts and finishes in Islamabad. The driving itinerary uses an overnight stop in Naran or Chilas in each direction.' },
      { question: 'Can I visit Attabad Lake and Passu on this Hunza trip?', answer: 'The package features Attabad Lake and the Passu area. Ask the team how to fit these stops alongside the forts and villages you want to see.' },
    ],
  },
  'k2-base-camp-trek-and-gondogoro-la-trek': {
    summary: 'This 20-day guided trek visits K2 Base Camp via the Baltoro Glacier and Concordia, then exits through Hushe by crossing Gondogoro La. The pass crossing changes the return route and adds a separate high-altitude objective. Ask the Skardu team about crossing requirements, equipment and the alternate plan if the pass is unavailable.',
    guides: ['/tours/gondogoro-la-pass-trek/', '/tours/concordia-k2-trek/', '/tours/pakistan-trekking-permit/'],
    faq: [
      { question: 'How does Gondogoro La change the K2 Base Camp trek?', answer: 'The outward Baltoro route still visits K2 Base Camp. After the base camp visit, the itinerary heads over Gondogoro La and descends through Hushe instead of retracing the Baltoro approach to Askoli.' },
      { question: 'What day does the sample itinerary cross Gondogoro La?', answer: 'The sample schedule puts the crossing on day 14, between the K2 Base Camp visit and the descent to Saicho and Hushe. Ask how weather or route conditions would change that schedule.' },
    ],
  },
  'k2-base-camp-trek': {
    summary: 'The 20-day guided K2 Base Camp Trek costs US$2,200 per person and starts in Islamabad. Travel through Skardu to Askoli, then follow the Baltoro Glacier to Concordia. Visit K2 Base Camp on a day hike and return via Askoli. The Gondogoro La crossing is a separate package.',
    guides: ['/tours/k2-base-camp-trek-cost/', '/tours/best-k2-base-camp-trek/', '/tours/k2-base-camp-trek-blog/', '/tours/pakistan-trekking-permit/', '/tours/concordia-k2-trek/'],
    faq: [
      { question: 'How many days does the K2 Base Camp package take?', answer: 'The published package runs for 20 days from Islamabad back to Islamabad. It includes the Skardu transfers, time to acclimatize at Paiju, the base camp visit and the return trek to Askoli.' },
      { question: 'When do trekkers reach Concordia and K2 Base Camp?', answer: 'The sample itinerary reaches Concordia on day 11 and visits K2 Base Camp on day 12. The K2 Base Camp visit is a day hike, with the actual schedule subject to conditions.' },
      { question: 'How much does the K2 Base Camp Trek cost?', answer: 'The standard 20-day K2 Base Camp Trek costs US$2,200 per person. Send your dates and group size to our Skardu team to confirm availability and request a written breakdown of inclusions.' },
      { question: 'Can I add the Gondogoro La pass crossing?', answer: 'Yes. Choose the separate K2 Base Camp and Gondogoro La package to cross the pass and descend toward Hushe. The standard itinerary returns on the Baltoro side.' },
    ],
  },
  'k2-expedition-pakistan': {
    summary: 'The K2 expedition is a summit-climbing package in Pakistan’s Karakoram. It approaches K2 Base Camp from Skardu via Askole, the Baltoro Glacier and Concordia before starting the climbing phase. The published plan uses the Abruzzi Spur. Discuss your previous high-altitude climbs, the proposed route and the level of mountain support with the team.',
    guides: ['/tours/pakistan-trekking-permit/', '/tours/baltoro-glacier-trek/'],
    faq: [
      { question: 'Which climbing route does the K2 expedition use?', answer: 'The published expedition plan lists the Abruzzi Spur. Ask the team to confirm the climbing route, camp arrangements and services for the proposed departure.' },
      { question: 'How does the expedition differ from the K2 Base Camp Trek?', answer: 'The expedition adds high-camp rotations and a summit attempt beyond base camp. The separate trekking itinerary visits base camp and returns through the Baltoro Glacier.' },
    ],
  },
  'khosar-gang-peak-expedition': {
    summary: 'The Khosar Gang expedition goes through Skardu to Shigar Valley, where the approach to base camp begins. The published itinerary includes acclimatization and ice training, a move to high camp, a summit attempt and a contingency day. Before booking, ask the team to confirm the exact objective and equipment requirements.',
    guides: ['/tours/khosar-gang-expedition-blog/', '/tours/skardu-travel-guide/'],
    faq: [
      { question: 'Where does the Khosar Gang approach begin?', answer: 'The itinerary uses Skardu for access to Shigar Valley, then begins trekking toward base camp from Shigar.' },
      { question: 'Does the Khosar Gang plan set aside time for ice training?', answer: 'Yes. The sample itinerary schedules acclimatization and ice training before the move to high camp. Ask which skills and equipment the team expects you to bring.' },
    ],
  },
  'kutwal-lake-trek-haramosh-valley-07-days': {
    summary: 'The seven-day Kutwal Lake trek travels from Islamabad to Gilgit and starts walking from Sassi in Haramosh Valley. The route uses Iskere as an overnight stop before reaching Kutwal Lake, with time near the lake and glacier on day four. The return follows the same valley to Sassi and Gilgit.',
    guides: ['/tours/kutwal-lake-trek-blog/', '/tours/best-time-to-visit-pakistan/'],
    faq: [
      { question: 'Where does the Kutwal Lake hike begin?', answer: 'The walking route begins at Sassi after traveling through Gilgit. The first trek stage takes the group from Sassi to Iskere.' },
      { question: 'When does the Kutwal Lake trip reach the lake?', answer: 'The sample schedule reaches Kutwal Lake from Iskere on day three and spends day four exploring the lake area and Haramosh Glacier before returning.' },
    ],
  },
  'laila-peak-expedition': {
    summary: 'The Laila Peak expedition approaches base camp from Hushe in Gilgit-Baltistan. The sample itinerary travels through Skardu, drives to Hushe and treks to base camp before the acclimatization and climbing period. The team can confirm the route, technical experience required and the number of reserve days when quoting the trip.',
    guides: ['/tours/laila-peak-expedition-blog/', '/tours/hushe-valley-trek/'],
    faq: [
      { question: 'Which village is the starting point for the Laila Peak approach?', answer: 'The sample itinerary drives from Skardu to Hushe and starts the approach trek from Hushe Village the following day.' },
      { question: 'When are climbing days planned for Laila Peak?', answer: 'The sample itinerary groups days six to twelve as acclimatization and climbing. Confirm the schedule and any weather reserve days with the team.' },
    ],
  },
  'nanga-parbat-base-camp-trek': {
    summary: 'The nine-day Nanga Parbat Base Camp trek begins in Islamabad and approaches the mountain through Fairy Meadows. The sample itinerary reaches base camp on day four, sets aside day five for acclimatization there and descends through Fairy Meadows. This is the Fairy Meadows route on the north side of the mountain.',
    guides: ['/tours/best-nanga-parbat-base-camp-trek/', '/tours/nanga-parbat-base-camp-trek-blog/', '/tours/fairy-meadows-trek-blog/'],
    faq: [
      { question: 'Which route goes to Nanga Parbat Base Camp on this trek?', answer: 'This itinerary approaches from Fairy Meadows. It goes to base camp and returns through Fairy Meadows before the drive back toward Islamabad.' },
      { question: 'How long is the Nanga Parbat Base Camp package?', answer: 'The published itinerary allows nine days from Islamabad to Islamabad, including a day set aside for acclimatization at base camp.' },
    ],
  },
  'naran-kaghan': {
    summary: 'The Naran and Kaghan tour travels from Islamabad into the Kaghan Valley in Khyber Pakhtunkhwa. The sample schedule uses Naran as a base and lists Saif-ul-Mulook, Shogran and Babusar Top among its stops. Confirm the daily driving plan and which roads are expected to be open for your travel dates.',
    scheduleNote: 'The package lists four days and the published schedule details three. Ask what the fourth day covers before booking.',
    guides: ['/tours/best-time-to-visit-pakistan/'],
    faq: [
      { question: 'Is Babusar Top part of the Naran and Kaghan tour?', answer: 'Babusar Top is listed on the sample return day to Islamabad. Ask about road access and the alternative stops for your travel dates.' },
    ],
  },
  'pastore-peak-expedition': {
    summary: 'The Pastoro Peak expedition follows the Baltoro Glacier approach from Askole through Paiju, Urdukas and Concordia before turning toward Pastoro Base Camp. The sample itinerary sets aside a dedicated climbing period and returns along the Baltoro route. Ask the Skardu team to confirm the summit plan, exact route and climbing support for your group.',
    guides: ['/tours/pastore-peak-expedition-blog/', '/tours/concordia-k2-trek/'],
    faq: [
      { question: 'Does the Pastoro Peak approach go through Concordia?', answer: 'Yes. The itinerary reaches Concordia on day ten and continues to Pastoro Base Camp the next day.' },
      { question: 'How much time is set aside for climbing Pastoro Peak?', answer: 'Days 12–18 form the climbing period in the sample plan. Ask the team how the climbing and reserve days would be arranged for your departure.' },
    ],
  },
  'skardu-trek': {
    summary: 'This six-day Skardu and Baltistan sightseeing itinerary starts in Islamabad and covers Shigar Valley, Upper Kachura Lake, Soq Valley and Khaplu. The sample schedule includes a free day or an optional visit to Deosai Plateau. Ask the Skardu team which transfers, hotels and optional excursions your group’s quote covers.',
    guides: ['/tours/skardu-travel-guide/', '/tours/luxury-skardu-tour-blog/'],
    faq: [
      { question: 'Which places are on the six-day Skardu tour?', answer: 'Shigar Valley, Upper Kachura, Soq Valley and Khaplu are in the sample itinerary. Deosai Plateau is shown as an optional excursion.' },
      { question: 'Does the Skardu itinerary allow a day at leisure?', answer: 'Yes. Day four can be a leisure day or an optional visit to Deosai Plateau. Ask the team about road access and the price of the optional excursion.' },
    ],
  },
  'snow-lake-biafo-hispar-la-trek': {
    summary: 'The Snow Lake trek is a traverse of the Biafo and Hispar glacier systems in the Karakoram. The published route approaches from Askoli via Skardu, crosses Snow Lake and Hispar La, then exits via Hispar village toward Hunza. Ask the team to confirm the full schedule and the glacier travel requirements before booking.',
    scheduleNote: 'The package is listed at 20 days, while the sample itinerary shows an international departure on day 21. Confirm your final day with the team.',
    guides: ['/tours/snow-lake-trek-pakistan/', '/tours/pakistan-trekking-permit/'],
    faq: [
      { question: 'Where does the Snow Lake trek start and finish walking?', answer: 'The sample trek starts near Askoli on the Biafo side and finishes at Hispar village after crossing Snow Lake and Hispar La. Road travel continues to Karimabad.' },
      { question: 'Does the Snow Lake trek end in Hunza?', answer: 'The walking traverse ends at Hispar village. The sample package continues by road to Karimabad in Hunza before heading toward Gilgit and back to Islamabad.' },
    ],
  },
  'spantik-base-camp-trek': {
    summary: 'The 13-day Spantik Base Camp trek approaches Golden Peak from Arandu by way of Chogo Brangsa and Balocho. The sample itinerary reaches base camp on day seven, allows another day there and returns to Skardu via Arandu. This itinerary finishes at base camp before retracing the approach route.',
    guides: ['/tours/spantik-base-camp-trek/', '/tours/skardu-travel-guide/'],
    faq: [
      { question: 'Does the Spantik Base Camp trek reach the summit?', answer: 'The objective is Spantik Base Camp. The itinerary includes a rest day at base camp and returns via Arandu. Choose the separate Spantik Peak expedition for a summit-climbing itinerary.' },
      { question: 'Which village is the starting point for the Spantik Base Camp trek?', answer: 'The walking approach starts at Arandu, reached by jeep from the Skardu side. The route camps at Chogo Brangsa and Balocho.' },
    ],
  },
  'spantik-peak-expedition': {
    summary: 'The 28-day Spantik Peak expedition approaches Golden Peak from Arandu via Chogo Brangsa and Bolocho in Gilgit-Baltistan. The itinerary reaches Spantik Base Camp on day six before a climbing and acclimatization period. Ask for the proposed camp schedule, available mountain support and what the team requires of climbers on your departure.',
    guides: ['/tours/spantik-expedition-blog/', '/tours/spantik-peak-expedition-blog/', '/tours/pakistan-trekking-permit/'],
    faq: [
      { question: 'How long is the Spantik climbing expedition?', answer: 'The published itinerary is 28 days from Islamabad, with days seven to twenty set aside for acclimatization and climbing before the return.' },
      { question: 'Is the Spantik expedition the same as the base camp trek?', answer: 'They share the approach from Arandu. The expedition continues into a summit-climbing phase, while the trekking package returns from base camp.' },
    ],
  },
  'thalay-la-trek': {
    summary: 'The Thalay La trek crosses from the Khaplu side of Baltistan into Hushe Valley. The sample itinerary travels from Skardu to Khaplu, then climbs from Thalay Broq to high camp before crossing the pass. It allows time in Hushe before returning to Skardu. Confirm the complete schedule for your dates.',
    scheduleNote: 'The package lists seven days and the sample itinerary shows a day-eight departure from Skardu. Check the final day when arranging transfers.',
    guides: ['/tours/thalay-la-trek-blog/', '/tours/hushe-valley-trek/'],
    faq: [
      { question: 'Which valleys does the Thalay La trek connect?', answer: 'The sample route starts on the Khaplu side, climbs through Thalay Broq and crosses Thalay La toward Hushe Valley.' },
      { question: 'Where does the Thalay La trip finish?', answer: 'The itinerary descends toward Hushe Valley after crossing the pass and returns by road to Skardu, where the trip ends.' },
    ],
  },
  'trango-towers-expedition': {
    summary: 'The Trango Towers expedition is a technical climbing trip in Pakistan’s Karakoram. The approach uses Skardu, Askole and the Baltoro Glacier before reaching Trango Base Camp. Great Trango Tower and Nameless Tower are different objectives. Tell the team which tower and route you are considering when requesting a plan and quote.',
    guides: ['/tours/trango-towers-tour/', '/tours/trango-towers-trek/', '/tours/trango-towers-trek-blog/', '/tours/pakistan-trekking-permit/'],
    faq: [
      { question: 'How do climbers reach Trango Base Camp?', answer: 'The sample approach drives from Skardu to Askole and treks through Jhola, Paiju and Faqeer Camp before reaching Trango Base Camp on day nine.' },
    ],
  },
}

export function planningForTour(path: string) {
  const slug = path.split('/')[2]
  return planning[slug]
}
