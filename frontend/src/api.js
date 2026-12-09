const DEFAULT_API_URL = 'http://localhost:5001/api'

export function createApiClient({
  baseUrl = import.meta.env?.VITE_API_URL || DEFAULT_API_URL,
  fetchImpl = globalThis.fetch
} = {}) {
  const apiUrl = baseUrl.replace(/\/+$/, '')

  async function request(path, { body, headers = {}, ...options } = {}) {
    const requestHeaders = { ...headers }
    if (body !== undefined) requestHeaders['Content-Type'] = 'application/json'

    const response = await fetchImpl(`${apiUrl}${path}`, {
      ...options,
      headers: requestHeaders,
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    })
    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.error || `Request failed with status ${response.status}`)
    }

    return result
  }

  return {
    get(path) {
      return request(path)
    },
    post(path, body) {
      return request(path, { method: 'POST', body })
    },
    patch(path, body) {
      return request(path, { method: 'PATCH', body })
    },
    delete(path) {
      return request(path, { method: 'DELETE' })
    }
  }
}
