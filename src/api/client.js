const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:3101'

export class ApiError extends Error {
  constructor(status, code) {
    super(code)
    this.name = 'ApiError'
    this.status = status // HTTP status, 0 when the server could not be reached
    this.code = code // errorCode from the backend
  }
}

export async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR')
  }

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    throw new ApiError(response.status, error?.errorCode ?? 'UNKNOWN_ERROR')
  }

  // Logout answers 204 without a body.
  if (response.status === 204) return null
  return response.json()
}
