import Link from 'next/link'

const notes = {
  '/tour/': {
    title: 'How much time do you have in Pakistan?',
    paragraphs: [
      <>With less than a week, compare the <Link href="/tour/hunza-valley/">Hunza Valley</Link> road trip with the <Link href="/tour/skardu-trek/">Skardu tour</Link>. Both run for six days, but the Skardu itinerary allows more time for day trips from one base.</>,
      <>For a longer walking trip, compare nights in camp as well as total days. The <Link href="/tour/k2-base-camp-trek/">K2 Base Camp trek</Link> and the Gondogoro La crossing both take 20 days. They follow different routes home from the glacier.</>,
    ],
  },
  '/tour-type/trekking/': {
    title: 'Which trek fits your time and experience?',
    paragraphs: [
      <>For a week on the trail, compare <Link href="/tour/kutwal-lake-trek-haramosh-valley-07-days/">Kutwal Lake</Link> in the Haramosh Valley with the <Link href="/tour/thalay-la-trek/">Thalay La crossing</Link>. The first takes you to a lake beneath the mountains. The second takes you over a pass. Check where each itinerary starts before booking flights.</>,
      <>With 20 days, you can follow the Baltoro Glacier to K2 Base Camp. The classic route returns over familiar ground. The <Link href="/tour/k2-base-camp-trek-and-gondogoro-la-trek/">Gondogoro La itinerary</Link> heads towards Hushe over a high pass when conditions allow. Tell our guides about your longest walking day, previous nights at altitude and experience on snow so they can help you choose between them.</>,
    ],
  },
  '/tour-type/expedition/': {
    title: 'Choosing a climbing objective',
    paragraphs: [
      <>Start with the kind of climbing you want to do. The <Link href="/tour/trango-towers-expedition/">Trango Towers</Link> draw teams looking for long granite routes. A <Link href="/tour/broad-peak-expedition/">Broad Peak expedition</Link> involves a glacier approach and several weeks at altitude. The number of days on the calendar tells only part of the story.</>,
      <>When you contact our Skardu team, include your intended route, previous climbs, highest sleeping altitude and the number of climbers in your party. Ask for a written breakdown of the approach, base camp services and support above camp. Compare the time set aside for acclimatisation, weather delays and the return to Skardu before choosing your travel dates.</>,
    ],
  },
  '/tour-type/tour/': {
    title: 'Hunza, Skardu or the Kaghan Valley?',
    paragraphs: [
      <>Choose the <Link href="/tour/hunza-valley/">Hunza Valley tour</Link> if the road journey is part of the attraction. The six-day plan starts in Islamabad and breaks the drive north with an overnight stop. Look closely at the travel days if you want more time to explore Hunza on foot.</>,
      <>The <Link href="/tour/skardu-trek/">Skardu itinerary</Link> also takes six days. It includes visits to Shigar, Upper Kachura and the Soq Valley, with time for Khaplu. Ask about the optional Deosai excursion and the alternative plan if the plateau road is closed.</>,
      <>For a shorter trip from Islamabad, look at <Link href="/tour/naran-kaghan/">Naran and Kaghan</Link>. The sample route includes Lake Saif-ul-Mulook and Shogran. Confirm which stops are accessible in your travel month. If you are travelling with children or older relatives, tell us how long you prefer to spend in the vehicle each day and whether you need rooms close together.</>,
    ],
  },
  '/contact-us/': {
    title: 'What happens after you enquire?',
    paragraphs: [
      <>Tell us your preferred travel month, group size and the route you have in mind. If you are deciding between trips, choose “Custom trip” and include the places you most want to see. For a trek, it helps to know where you have walked before and how many nights you have spent at altitude.</>,
      <>Our Skardu team can then check the dates, suggest an itinerary and explain what the price covers. A request leaves your dates open until the team confirms them. Before paying a deposit, review the <Link href="/booking-policy/">booking and refund policy</Link> and ask for the agreed route, inclusions and total cost in writing.</>,
    ],
  },
  '/gallery/': {
    title: 'From Skardu airport to the trail',
    paragraphs: [
      <>The first photographs show our team meeting visitors in Skardu and walking through the valley. Look beyond the group portraits and you can see where the green fields end and the rocky slopes begin. Open a photograph to see the full frame.</>,
      <>The route photographs below show different parts of northern Pakistan. Compare the granite walls of the <Link href="/tour/trango-towers-expedition/">Trango Towers</Link> with the glacier landscape on the <Link href="/tour/k2-base-camp-trek/">K2 Base Camp trek</Link>. For a closer look at the peaks, the <Link href="/blogs/mountains/">mountain directory</Link> groups them by valley and range.</>,
    ],
  },
}

export function PlanningNotes({path}: {path:string}) {
  if (!Object.hasOwn(notes,path)) return null
  const {title,paragraphs} = notes[path as keyof typeof notes]
  return <section className="wrap planning-notes">
    <h2>{title}</h2>
    <div>{paragraphs.map((paragraph,i)=><p key={i}>{paragraph}</p>)}</div>
  </section>
}
