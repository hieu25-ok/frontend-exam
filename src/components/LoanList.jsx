import { ResourceSection } from './ResourceSection.jsx'

export function LoanList({ loans, items }) {
  // A loan holds only itemId, so the name comes from the catalog.
  function getItemName(itemId) {
    return items.data?.find((item) => item.id === itemId)?.name ?? itemId
  }

  return (
    <ResourceSection
      title="My loans"
      resource={loans}
      emptyText="You have no loans yet."
    >
      <table>
        <thead>
          <tr>
            <th scope="col">Equipment</th>
            <th scope="col">Status</th>
            <th scope="col">Borrowed at</th>
          </tr>
        </thead>
        <tbody>
          {loans.data?.map((loan) => (
            <tr key={loan.id}>
              <th scope="row">{getItemName(loan.itemId)}</th>
              <td>{loan.status}</td>
              <td>{new Date(loan.createdAt).toLocaleString('en-GB')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ResourceSection>
  )
}
