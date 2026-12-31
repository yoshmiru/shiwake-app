/** @jsxImportSource hono/jsx */
import type { Child } from 'hono/jsx'

type Tab = {
  label: string
  href: string
  active: boolean
}

export function Tabs({ tabs }: { tabs: Tab[] }) {
  return (
    <div class="tabs">
      {tabs.map((t) => (
        <a href={t.href} class={`tab-btn ${t.active ? 'active' : ''}`} key={t.href}>
          {t.label}
        </a>
      ))}
    </div>
  )
  }
