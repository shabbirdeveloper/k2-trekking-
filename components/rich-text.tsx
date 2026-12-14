import { createElement } from 'react'
import parse, { attributesToProps, domToReact, htmlToDOM, type DOMNode, type Element, type HTMLReactParserOptions } from 'html-react-parser'
import { photoDescription } from '../lib/images'
import { answerHtml, questionText } from '../lib/structured-data'
import type { FAQ } from '../lib/site'
import { PhotoImage } from './ui'

function isElement(node: { type: string }): node is Element {
  return node.type === 'tag'
}

export function RichText({ html, parentHeading = 1 }: { html: string; parentHeading?: 1 | 2 }) {
  let previousHeading: number = parentHeading
  const options: HTMLReactParserOptions = {
    replace(node) {
      if (!isElement(node)) return
      if (node.name === 'img') {
        const { src, alt = '' } = node.attribs
        return src ? <PhotoImage src={src} alt={photoDescription(src, alt)} /> : <></>
      }
      if (/^h[2-6]$/.test(node.name)) {
        const original = Number(node.name.slice(1))
        const level = Math.max(parentHeading + 1, Math.min(original, previousHeading + 1))
        previousHeading = level
        if (level !== original) {
          return createElement(`h${level}`, attributesToProps(node.attribs), domToReact(node.children as DOMNode[], options))
        }
      }
    },
  }

  // Only render HTML already sanitized and mirrored by the WordPress importer.
  return <div className="rich-text">{parse(html, options)}</div>
}

function textOf(node: DOMNode): string {
  if (node.type === 'text') return node.data
  return isElement(node) ? node.children.map(child => textOf(child as DOMNode)).join('') : ''
}

function elementAfter(node: Element) {
  let next = node.next
  while (next && !isElement(next)) next = next.next
  return next
}

export function articleMarkup(html: string) {
  const nodes = htmlToDOM(html).filter(isElement)
  const faqHeading = nodes.find(node => node.name === 'h2' && node.attribs.id === 'frequently-asked-questions')
  const faqWrapper = faqHeading && elementAfter(faqHeading)

  function readQuestions(node: Element): FAQ[] {
    if (node.name === 'h3') {
      const next = elementAfter(node)
      const question = textOf(node).trim()
      const answer = next && ['div', 'p'].includes(next.name) ? textOf(next).trim() : ''
      return question.endsWith('?') && answer ? [{ question, answer }] : []
    }
    return node.children.filter(isElement).flatMap(readQuestions)
  }

  const howToHeading = nodes.find(node => node.name === 'h2' && node.attribs.id === 'check-your-trekking-permit')
  const intro = howToHeading && elementAfter(howToHeading)
  const list = intro && elementAfter(intro)
  const howTo = howToHeading && list?.name === 'ol' ? {
    name: textOf(howToHeading).trim(),
    steps: list.children.filter(isElement).filter(child => child.name === 'li').map(item => textOf(item).trim()),
  } : undefined

  return { faq: faqWrapper?.name === 'div' ? readQuestions(faqWrapper) : [], howTo }
}

export function Accordion({ entries }: { entries: FAQ[] }) {
  return (
    <div className="accordion">
      {entries.map(({ question, answer }, i) => (
        <details key={`${i}-${question}`}>
          <summary>{questionText(question)}</summary>
          <RichText html={answerHtml(answer)} parentHeading={2} />
        </details>
      ))}
    </div>
  )
}
