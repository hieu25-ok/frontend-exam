import { useRef, useState } from 'react'
import { getErrorMessage } from '../api/errorMessages.js'
import { useResource } from '../api/useResource.js'
import { useAuth } from '../auth/useAuth.js'
import { Catalog } from '../components/Catalog.jsx'
import { LoanList } from '../components/LoanList.jsx'

export function EquipmentPage() {
  const { user, authRequest } = useAuth()
  const items = useResource('/items')
  const loans = useResource('/loans')
  const [borrowingId, setBorrowingId] = useState(null)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  // A ref changes immediately, so a second click is blocked before re-render.
  const isBorrowing = useRef(false)

  const canBorrow = user.role === 'editor'

  async function handleBorrow(item) {
    if (isBorrowing.current) return
    isBorrowing.current = true
    setBorrowingId(item.id)
    setSuccess('')
    setError('')

    try {
      await authRequest('/loans', {
        method: 'POST',
        body: { itemId: item.id },
      })
      setSuccess(`You borrowed: ${item.name}.`)
      await Promise.all([items.refresh(), loans.refresh()])
    } catch (err) {
      setError(getErrorMessage(err))
      // 409: someone took the last unit, so our catalog is out of date.
      if (err.status === 409) await items.refresh()
    } finally {
      isBorrowing.current = false
      setBorrowingId(null)
    }
  }

  return (
    <main>
      <h1>Equipment</h1>
      {!canBorrow && <p>Your account has read-only access.</p>}

      <p role="status" className="success">
        {success}
      </p>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}

      <Catalog
        items={items}
        canBorrow={canBorrow}
        borrowingId={borrowingId}
        onBorrow={handleBorrow}
      />
      <LoanList loans={loans} items={items} />
    </main>
  )
}
