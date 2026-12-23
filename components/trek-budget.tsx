'use client'

import { useState } from 'react'
import Link from 'next/link'
import styles from './trek-budget.module.css'

const dollars = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
const usd = (value: number) => 'US$' + dollars.format(value)

export function TrekBudget({ rate }: { rate: number }) {
  const [people, setPeople] = useState('1')
  const [travel, setTravel] = useState('')
  const [extras, setExtras] = useState('')
  const count = Number(people)
  const valid = /^\d{1,3}$/.test(people) && count > 0 &&
    [travel, extras].every(value => /^(?:\d{1,6}(?:\.\d{0,2})?|\.\d{1,2})?$/.test(value))
  const price = rate * count
  const advance = price * 0.30
  const personal = (Number(travel) + Number(extras)) * count

  return <section id="budget-calculator" className={styles.budget} aria-labelledby="budget-title">
    <h2 id="budget-title">Trek budget calculator</h2>
    <p>Start with {usd(rate)} per trekker. Enter extra costs in US dollars for one person only.</p>
    <div className={styles.fields}>
      <label>Trekkers
        <input inputMode="numeric" value={people} onChange={e=>setPeople(e.target.value)} />
      </label>
      <label>Travel to Islamabad and back
        <input placeholder="0" inputMode="decimal" value={travel} onChange={e=>setTravel(e.target.value)} />
      </label>
      <label>Other expenses
        <input placeholder="0" inputMode="decimal" value={extras} onChange={e=>setExtras(e.target.value)} />
      </label>
    </div>
    <div aria-live="polite" aria-atomic="true" className={styles.results}>
      {valid ? <>
        <dl>
          <div><dt>Package for {count}</dt><dd>{usd(price)}</dd></div>
          <div><dt>30% advance</dt><dd>{usd(advance)}</dd></div>
          <div><dt>70% balance</dt><dd>{usd(price - advance)}</dd></div>
        </dl>
        <div className={styles.total}>
          <span>Group total including {usd(personal)} in extras</span>
          <strong>{usd(price + personal)}</strong>
        </div>
      </> : <p>Enter 1 to 999 trekkers and non-negative costs below US$1,000,000. Use up to two decimals and no commas.</p>}
    </div>
    <noscript>Enable JavaScript to change the estimate, or use the examples below.</noscript>
    <footer>
      <span>Estimate only. Confirm your dates and inclusions in writing.</span>
      <Link href="/tour/k2-base-camp-trek/#tour-enquiry">Request a quote ↗</Link>
    </footer>
  </section>
}
