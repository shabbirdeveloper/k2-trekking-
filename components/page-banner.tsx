import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import { hero } from '../lib/contact'
import { breadcrumbSnippet, type Crumb } from '../lib/structured-data'
import { JsonLd } from './json-ld'
import { PhotoImage } from './ui'

export function PageBanner({ title, path, description, image = hero, parent, children }: Crumb & {
  description?: string; image?: string; parent?: Crumb; children?: ReactNode
}) {
  const ancestors = [{ title: 'Home', path: '/' }, ...(parent ? [parent] : [])]

  return (
    <section className="page-banner">
      <PhotoImage className="backdrop" src={image} alt="" eager />
      <div className="wrap">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          {ancestors.map(item => <Fragment key={item.path}>
            <Link href={item.path}>{item.title}</Link><span aria-hidden="true">/</span>
          </Fragment>)}
          <span aria-current="page">{title}</span>
        </nav>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {children}
      </div>
      <JsonLd value={breadcrumbSnippet([...ancestors, { title, path }])} />
    </section>
  )
}
