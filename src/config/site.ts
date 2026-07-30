export const SITE = {
  name: 'Engyon',
  title: 'Engyon — Protected text for collaborative work',
  description:
    'Engyon provides cryptographic confidentiality, integrity, and provenance for text-based documents. Edit, encrypt, sign, and share — all within your file.',
  url: 'https://www.engyon.org',
  tagline: 'Protected text for collaborative work.',
  github: 'https://github.com/engyon/enprot',
  crates: 'https://crates.io/crates/enprot',
  docs: '/docs/',
  syntax: '/syntax/',
  spec: '/spec/',
  contactEmail: 'open.source@ribose.com',
  legal: {
    name: 'Ribose Group Inc.',
    tos: 'https://www.ribose.com/tos',
    privacy: 'https://www.ribose.com/privacy',
  },
}

export interface NavItem {
  label: string
  href: string
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Features', href: '/features/' },
  { label: 'Syntax', href: '/syntax/' },
  { label: 'Docs', href: '/docs/' },
  { label: 'Cookbook', href: '/cookbook/' },
  { label: 'Spec', href: '/spec/' },
  { label: 'FAQ', href: '/faq/' },
  { label: 'About', href: '/about/' },
]
