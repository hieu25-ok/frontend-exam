import { request } from './client.js'

export function login(username, password) {
  return request('/auth/login', {
    method: 'POST',
    body: { username, password },
  })
}

export function logout(token) {
  // The backend requires a JSON body, even an empty one.
  return request('/auth/logout', { method: 'POST', body: {}, token })
}
