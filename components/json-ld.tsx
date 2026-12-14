import type { Thing, WithContext } from 'schema-dts'

export function JsonLd({ value }: { value: WithContext<Thing> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(value).replaceAll('<', '\\u003c') }} />
}
