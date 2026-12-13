import { apiBaseUrl } from '@/shared/config'

type QueryValue = string | number | boolean | undefined

interface RequestOptions {
  params?: Record<string, QueryValue>
  signal?: AbortSignal
}

export class HttpError extends Error {
  readonly status: number

  constructor(status: number, statusText: string) {
    super(`Request failed: ${status} ${statusText}`.trim())
    this.name = 'HttpError'
    this.status = status
  }
}

async function get<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const url = new URL(`${apiBaseUrl}/${path.replace(/^\/+/, '')}`)

  for (const [key, value] of Object.entries(options.params ?? {})) {
    if (value !== undefined) {
      url.searchParams.set(key, String(value))
    }
  }

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: options.signal,
  })

  if (!response.ok) {
    throw new HttpError(response.status, response.statusText)
  }

  return response.json() as Promise<T>
}

export const http = { get }
