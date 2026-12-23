import { useCallback, useState } from 'react'
import * as authApi from '../api/authApi.js'
import { request } from '../api/client.js'
import { AuthContext } from './AuthContext.js'

const signedOut = { token: null, user: null, notice: '' }

export function AuthProvider({ children }) {
  // The token lives only in React state, never in localStorage or cookies.
  const [auth, setAuth] = useState(signedOut)
  const { token, user, notice } = auth

  async function login(username, password) {
    const result = await authApi.login(username, password)
    setAuth({ token: result.token, user: result.user, notice: '' })
  }

  async function logout() {
    // Clear local data first so signing out works even if the server is down.
    setAuth(signedOut)
    try {
      await authApi.logout(token)
    } catch {
      // Already signed out here; the server session expires within an hour.
    }
  }

  // Use this for every protected call: it adds the token and handles 401.
  const authRequest = useCallback(
    async (path, options) => {
      try {
        return await request(path, { ...options, token })
      } catch (error) {
        if (error.status === 401) {
          // Compare tokens so a late 401 from Alice cannot sign Bob out.
          setAuth((current) =>
            current.token === token
              ? {
                  ...signedOut,
                  notice: 'Your session has ended. Please sign in again.',
                }
              : current,
          )
        }
        throw error
      }
    },
    [token],
  )

  return (
    <AuthContext value={{ user, notice, login, logout, authRequest }}>
      {children}
    </AuthContext>
  )
}
