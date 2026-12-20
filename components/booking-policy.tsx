import { email } from '../lib/contact'
import { PageBanner } from './page-banner'
import './booking-policy.css'

const topics = [
  ['payments', 'Booking and payments'],
  ['cancellations', 'Cancellation and refunds'],
  ['processing', 'Refund timing'],
  ['conditions', 'Booking conditions'],
  ['service', 'Our commitment'],
]

export function BookingPolicy() {
  return <div className="booking-policy">
    <PageBanner title="Booking, Payment, Cancellation &amp; Refund Policy" path="/booking-policy/" description="K2 Trekking and Expedition – Pakistan" />
    <div className="wrap article-grid">
      <aside>
        <nav className="policy-index" aria-label="Policy sections">
          <strong>On this page</strong>
          {topics.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </nav>
      </aside>
      <article className="article-body rich-text">
          <p>At K2 Trekking and Expedition, we are committed to providing transparent booking procedures, secure payment options, professional expedition services, and reliable travel arrangements throughout Pakistan and Gilgit-Baltistan.</p>
          <p>As a locally operated trekking and mountaineering company based in Gilgit-Baltistan, we understand the importance of trust, safety, and proper preparation when organizing high-altitude adventures. Our booking and cancellation policy has been designed to ensure transparency for international travelers, trekking groups, mountaineers, and adventure enthusiasts booking trips in Pakistan.</p>
          <p>Whether you are planning the legendary K2 Base Camp Trek, Gondogoro La Trek, K2 Expedition, Broad Peak Expedition, Spantik Peak Climbing, or a cultural tour in Gilgit-Baltistan, please read the following booking, payment, cancellation, and refund terms carefully before confirming your reservation.</p>
        <section id="payments">
          <h2>Advance Booking &amp; Payment Terms</h2>
          <p>To secure your reservation with K2 Trekking and Expedition, the following payment schedule applies to all trekking tours, mountaineering expeditions, peak climbing programs, and cultural trips.</p>
          <h3>30% Advance Payment – Booking Confirmation</h3>
          <p>A 30% advance payment of the total trip cost is required to confirm your booking.</p>
          <ul>
            <li>A booking is officially confirmed once the advance payment has been received and verified by our company.</li>
            <li>The advance payment allows us to initiate essential trip preparations, including government permit applications, accommodation reservations, transportation arrangements, expedition logistics, and staff preparation.</li>
            <li>Early booking is strongly recommended, particularly for fixed-departure K2 Base Camp treks and high-altitude mountaineering expeditions.</li>
          </ul>
          <h3>Remaining 70% Balance – Final Payment</h3>
          <p>The remaining 70% balance must be paid according to either of the following arrangements:</p>
          <h4>Advance bank transfer</h4>
          <p>Clients may pay the outstanding balance at least 30 days before the scheduled trip departure date.</p>
          <h4>Cash payment upon arrival in Islamabad</h4>
          <p>Clients may also settle the remaining balance in cash upon arrival in Islamabad, Pakistan.</p>
          <ul>
            <li>Payment must be made in USD or EUR.</li>
            <li>Following arrival in Islamabad and transfer to the hotel, clients will attend an official pre-trip briefing.</li>
            <li>The remaining balance must be settled after the briefing and before the official commencement of the trip.</li>
          </ul>
          <p>All payments must be made directly to K2 Trekking and Expedition through our officially designated company bank accounts or authorized payment channels.</p>
        </section>
        <section id="cancellations">
          <h2>Cancellation &amp; Refund Policy</h2>
          <p>We understand that unexpected personal, professional, or travel-related circumstances may affect your plans. K2 Trekking and Expedition therefore maintains a transparent cancellation and refund policy for confirmed bookings.</p>
          <p>Refund eligibility is calculated according to the number of calendar days remaining before the scheduled departure date.</p>
          <p>We count from the day we receive your written cancellation request. Send it by <a href={`mailto:${email}`}>email</a> or another recognized company channel.</p>
          <table className="policy-schedule">
            <caption>Cancellation schedule before other applicable deductions</caption>
            <thead>
              <tr>
                <th scope="col">Days before departure</th>
                <th scope="col">Fee as % of trip cost</th>
                <th scope="col">Refund if paid in full</th>
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">90 or more</th><td>0%</td><td>100%</td></tr>
              <tr><th scope="row">60–89</th><td>15%</td><td>85%</td></tr>
              <tr><th scope="row">45–59</th><td>30%</td><td>70%</td></tr>
              <tr><th scope="row">30–44</th><td>50%</td><td>50%</td></tr>
              <tr><th scope="row">29 or fewer</th><td colSpan={2}><strong>No refund</strong></td></tr>
            </tbody>
          </table>
          <h3>What if I have only paid the advance?</h3>
          <p>If you cancel at least 90 days before departure, you qualify for a refund of 100% of the amount paid. For cancellations 30–89 days before departure, we calculate the fee on the <strong>total trip cost</strong> and subtract it from the amount you have paid. The minimum refund is zero. If you cancel 29 days or fewer before departure, no refund is available.</p>
          <blockquote>For example, a 30% advance on a US$2,200 trip is US$660. If we receive your cancellation 75 days before departure, the 15% fee is US$330. Your refund is US$330 before any other applicable deductions.</blockquote>
          <h3>What the cancellation charges cover</h3>
          <ul>
            <li><strong>60–89 days.</strong> This deduction covers administrative expenses, invitation or sponsorship letter processing, documentation, government permit preparations, and initial logistical arrangements.</li>
            <li><strong>45–59 days.</strong> This deduction covers government permit processing, documentation, accommodation arrangements, transportation planning, staff preparations, and other operational expenses.</li>
            <li><strong>30–44 days.</strong> At this stage, substantial operational preparations and financial commitments may already have been made.</li>
          </ul>
          <p>See the <a href="#conditions">booking conditions</a> for written notice and any applicable third-party expenses.</p>
          <h3>Commitments for departures within 29 days</h3>
          <p>By this stage, significant financial and logistical commitments may already have been finalized, including:</p>
          <ul>
            <li>Hotel accommodation reservations and payments.</li>
            <li>Domestic flight bookings.</li>
            <li>Government trekking and mountaineering permits.</li>
            <li>Official applications and permissions through the Gilgit-Baltistan Department of Tourism Services (GB DTS).</li>
            <li>Professional guide, cook, and porter arrangements.</li>
            <li>High-altitude porter arrangements.</li>
            <li>Guide, cook, and porter life and accident insurance payments.</li>
            <li>Transportation and expedition logistics.</li>
            <li>Camping equipment, food supplies, and other operational arrangements.</li>
          </ul>
          <p>These advance commitments involve expenses that may not be recoverable when a cancellation occurs close to the departure date.</p>
        </section>
        <section id="processing">
          <h2>Refund Processing Time</h2>
          <p>For all eligible cancellations:</p>
          <ul>
            <li>Refunds will be processed within approximately 60 days (two months) from the date the cancellation is officially approved.</li>
            <li>Refunds will normally be issued through the original payment method wherever possible.</li>
            <li>Applicable bank transfer charges, intermediary bank fees, and currency conversion costs may be deducted where relevant.</li>
            <li>Clients will be informed once their refund has been processed.</li>
          </ul>
        </section>
        <section id="conditions">
          <h2>Important Cancellation &amp; Booking Conditions</h2>
          <p>To ensure transparency and avoid misunderstandings, the following conditions apply:</p>
          <ul>
            <li>All cancellation requests must be submitted in writing through our official company email or another recognized company communication channel.</li>
            <li>The cancellation date will be considered the date on which K2 Trekking and Expedition receives the written cancellation request.</li>
            <li>Government permit fees, invitation and sponsorship letter charges, non-refundable hotel reservations, domestic flight tickets, insurance payments, and other third-party expenses already paid may be subject to actual deductions where applicable. Such deductions will be disclosed and will not duplicate the applicable cancellation charge.</li>
            <li>Any changes to departure dates, itineraries, or booking arrangements must be mutually agreed upon by the client and the company.</li>
            <li>The cancellation and refund policy applies to all confirmed bookings operated by K2 Trekking and Expedition, including K2 Base Camp Trekking, Gondogoro La Trekking, K2 and Broad Peak Expeditions, Spantik Peak Climbing, other mountaineering expeditions, and cultural tours in Pakistan.</li>
          </ul>
          <p>For written cancellation requests, email <a href={`mailto:${email}`}>{email}</a>.</p>
        </section>
        <section id="service">
          <h2>Our Commitment to Safety, Transparency &amp; Professional Service</h2>
          <p>At K2 Trekking and Expedition, our clients’ satisfaction, safety, and trust are our highest priorities.</p>
          <p>As a locally operated adventure tourism company based in Gilgit-Baltistan, we take pride in our regional knowledge, experienced local mountain guides, professional expedition staff, and reliable logistical support.</p>
          <p>We are dedicated to delivering authentic and professionally organized mountain adventures across the Karakoram, Himalayas, and Hindu Kush mountain ranges.</p>
          <p>From the world-famous K2 Base Camp and Gondogoro La to challenging high-altitude climbing expeditions and unforgettable cultural journeys, our team works hard to make every adventure memorable and professionally managed.</p>
          <p>Thank you for choosing K2 Trekking and Expedition – Your Trusted Adventure Partner in Pakistan.</p>
        </section>
      </article>
    </div>
  </div>
}
