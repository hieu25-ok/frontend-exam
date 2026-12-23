import { ResourceSection } from './ResourceSection.jsx'

export function Catalog({ items, canBorrow, borrowingId, onBorrow }) {
  return (
    <ResourceSection
      title="Catalog"
      resource={items}
      emptyText="There is no equipment in the catalog."
    >
      <table>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Total</th>
            <th scope="col">Available</th>
            {canBorrow && <th scope="col">Action</th>}
          </tr>
        </thead>
        <tbody>
          {items.data?.map((item) => (
            <tr key={item.id}>
              <th scope="row">{item.name}</th>
              <td>{item.total}</td>
              <td>{item.available}</td>
              {canBorrow && (
                <td>
                  <button
                    type="button"
                    disabled={item.available === 0 || borrowingId !== null}
                    onClick={() => onBorrow(item)}
                  >
                    {borrowingId === item.id
                      ? 'Borrowing…'
                      : `Borrow ${item.name}`}
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </ResourceSection>
  )
}
