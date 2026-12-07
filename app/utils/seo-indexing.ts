export const SITE_ORIGIN = 'https://www.easyzp.com'

const PRIVATE_PREFIXES = ['/login', '/campus', '/employer', '/profile', '/im']
const TRAILING_SLASHES_RE = /\/+$/

export function normalizeIndexablePath(path: string) {
  const withoutQuery = (path.split('?')[0] || '/').split('#')[0] || '/'
  if (withoutQuery === '/')
    return '/'

  const trimmed = withoutQuery.replace(TRAILING_SLASHES_RE, '')
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`
}

export function isPrivateSeoPath(path: string) {
  const normalized = normalizeIndexablePath(path)
  return PRIVATE_PREFIXES.some(prefix => normalized === prefix || normalized.startsWith(`${prefix}/`))
}

export function isNotFoundLayout(layout: unknown) {
  return layout === '404'
}

export function buildCanonicalUrl(path: string) {
  const normalized = normalizeIndexablePath(path)
  return normalized === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${normalized}`
}
