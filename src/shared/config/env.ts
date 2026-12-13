const apiUrl = new URL(
  import.meta.env.VITE_API_BASE_URL || 'https://dummyjson.com',
)

if (!['http:', 'https:'].includes(apiUrl.protocol)) {
  throw new Error('VITE_API_BASE_URL must use HTTP or HTTPS')
}

export const apiBaseUrl = apiUrl.href.replace(/\/+$/, '')
