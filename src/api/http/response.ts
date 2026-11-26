import { type Request } from 'express'

export interface HateoasLinks {
  self: { href: string }
  [key: string]: { href: string; method?: string }
}

export interface ResourceResponse<T extends Record<string, unknown>> {
  data: T
  links: HateoasLinks
}

export interface CollectionResponse<T extends Record<string, unknown>> {
  data: T[]
  links: HateoasLinks
  meta: { count: number }
}

export const getBaseUrl = (req: Request): string => `${req.protocol}://${req.get('host') ?? ''}`

export const resourcePath = (resource: string, id: string): string => `/api/${resource}/${encodeURIComponent(id)}`

export const withLinks = <T extends Record<string, unknown>>(req: Request, resource: string, id: string, data: T, extraLinks: Record<string, { href: string; method?: string }> = {}): ResourceResponse<T> => {
  const baseUrl = getBaseUrl(req)
  const self = `${baseUrl}${resourcePath(resource, id)}`
  return {
    data,
    links: {
      self: { href: self },
      collection: { href: `${baseUrl}/api/${resource}`, method: 'GET' },
      ...extraLinks
    }
  }
}

export const withCollectionLinks = <T extends Record<string, unknown>>(req: Request, resource: string, data: T[]): CollectionResponse<T> => {
  const baseUrl = getBaseUrl(req)
  return {
    data,
    links: {
      self: { href: `${baseUrl}${req.originalUrl}` },
      create: { href: `${baseUrl}/api/${resource}`, method: 'POST' }
    },
    meta: { count: data.length }
  }
}
