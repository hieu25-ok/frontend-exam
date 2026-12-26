import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from './App.jsx'
import { AuthProvider } from './auth/AuthProvider.jsx'

// Substituted API: each test sets the answers in `routes`, no backend is needed.
let routes
let fetchMock

function reply(status, body) {
  return new Response(body === undefined ? null : JSON.stringify(body), { status })
}

function countRequests(name) {
  return fetchMock.mock.calls.filter(
    ([url, { method }]) => `${method} ${new URL(url).pathname}` === name,
  ).length
}

const projector = { id: 'i1', name: 'Projector', total: 1, available: 1 }
const aliceLoan = {
  id: 'loan-1',
  itemId: 'i1',
  ownerId: 'alice',
  status: 'active',
  createdAt: '2026-01-01T10:00:00.000Z',
}

beforeEach(() => {
  routes = {
    'POST /auth/login': ({ body }) =>
      reply(200, {
        token: `token-${body.username}`,
        user: {
          id: body.username,
          displayName: body.username,
          role: body.username === 'viewer' ? 'viewer' : 'editor',
        },
      }),
    'POST /auth/logout': () => reply(204),
    'GET /items': () => reply(200, [projector]),
    'GET /loans': () => reply(200, []),
  }
  fetchMock = vi.fn(async (url, { method, headers, body }) =>
    routes[`${method} ${new URL(url).pathname}`]({
      body: body && JSON.parse(body),
      token: headers.Authorization,
    }),
  )
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function renderApp() {
  render(
    <AuthProvider>
      <App />
    </AuthProvider>,
  )
  return userEvent.setup()
}

async function signIn(user, username) {
  await user.type(screen.getByLabelText('Username'), username)
  await user.type(screen.getByLabelText('Password'), 'demo-pass')
  await user.click(screen.getByRole('button', { name: 'Sign in' }))
  await screen.findByRole('button', { name: 'Sign out' })
}

test('a failed loan shows an error, refreshes the catalog and does not report success', async () => {
  const user = renderApp()
  await signIn(user, 'bob')
  const borrow = await screen.findByRole('button', { name: 'Borrow Projector' })

  // Someone else takes the last unit after Bob loaded the catalog.
  routes['POST /loans'] = () => reply(409, { errorCode: 'UNAVAILABLE' })
  routes['GET /items'] = () => reply(200, [{ ...projector, available: 0 }])
  await user.click(borrow)

  const alert = await screen.findByRole('alert')
  expect(alert.textContent).toContain('no longer available')
  expect(screen.queryByText(/you borrowed/i)).toBeNull()
  expect(screen.getByText('You have no loans yet.')).toBeTruthy()

  const row = await screen.findByRole('row', { name: /Projector 1 0/ })
  expect(within(row).getByRole('button').disabled).toBe(true)
  expect(countRequests('GET /items')).toBe(2)
})

test('a successful loan reports success and refreshes both lists', async () => {
  const user = renderApp()
  await signIn(user, 'alice')
  const borrow = await screen.findByRole('button', { name: 'Borrow Projector' })

  routes['POST /loans'] = () => reply(201, aliceLoan)
  routes['GET /items'] = () => reply(200, [{ ...projector, available: 0 }])
  routes['GET /loans'] = () => reply(200, [aliceLoan])
  await user.click(borrow)

  expect(await screen.findByText('You borrowed: Projector.')).toBeTruthy()
  expect(await screen.findByRole('row', { name: /Projector active/ })).toBeTruthy()
  expect(await screen.findByRole('row', { name: /Projector 1 0/ })).toBeTruthy()
  expect(screen.queryByRole('alert')).toBeNull()
})

test('a double click sends only one loan request', async () => {
  const user = renderApp()
  await signIn(user, 'alice')
  const borrow = await screen.findByRole('button', { name: 'Borrow Projector' })

  routes['POST /loans'] = () => reply(201, aliceLoan)
  // Both clicks happen before React renders again, so the disabled button
  // cannot stop the second one. Only the ref in handleBorrow can.
  act(() => {
    borrow.click()
    borrow.click()
  })

  await screen.findByText('You borrowed: Projector.')
  expect(countRequests('POST /loans')).toBe(1)
})

test('a viewer cannot borrow', async () => {
  const user = renderApp()
  await signIn(user, 'viewer')

  await screen.findByRole('row', { name: /Projector 1 1/ })
  expect(screen.queryByRole('button', { name: /borrow/i })).toBeNull()
})

test('a 401 signs the user out and removes private data', async () => {
  routes['GET /loans'] = () => reply(200, [aliceLoan])
  const user = renderApp()
  await signIn(user, 'alice')
  await screen.findByRole('row', { name: /Projector active/ })

  routes['POST /loans'] = () => reply(401, { errorCode: 'UNAUTHENTICATED' })
  await user.click(screen.getByRole('button', { name: 'Borrow Projector' }))

  const alert = await screen.findByRole('alert')
  expect(alert.textContent).toContain('session has ended')
  expect(screen.getByLabelText('Username')).toBeTruthy()
  expect(screen.queryByText('Projector')).toBeNull()
})

test("Alice's delayed response is not shown to Bob", async () => {
  let sendAliceLoans
  routes['GET /loans'] = ({ token }) =>
    token === 'Bearer token-alice'
      ? new Promise((resolve) => {
          sendAliceLoans = () => resolve(reply(200, [aliceLoan]))
        })
      : reply(200, [])

  const user = renderApp()
  await signIn(user, 'alice')
  await user.click(screen.getByRole('button', { name: 'Sign out' }))
  await signIn(user, 'bob')
  await screen.findByText('You have no loans yet.')

  sendAliceLoans()
  await new Promise((resolve) => setTimeout(resolve, 50))

  expect(screen.getByText('You have no loans yet.')).toBeTruthy()
  expect(screen.queryByRole('row', { name: /Projector active/ })).toBeNull()
})
