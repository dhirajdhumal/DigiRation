import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../context/auth-context/AuthContextProvider'

const RECORDS_URL = 'https://digiration-api.onrender.com/distributionRecords'

const AllocatedRation = () => {
  const { user } = useContext(AuthContext)
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const loadRecords = async () => {
      setLoading(true)
      setMessage('')

      try {
        const response = await fetch(RECORDS_URL)
        if (!response.ok) throw new Error(`Failed to load allocations (${response.status})`)

        const data = await response.json()
        setRecords(data.filter((record) =>
          record.village?.toLowerCase() === user?.village?.toLowerCase(),
        ).sort((a, b) => new Date(b.distributedAt) - new Date(a.distributedAt)))
      } catch (error) {
        setMessage(error.message)
      } finally {
        setLoading(false)
      }
    }

    if (user) loadRecords()
  }, [user])

  return (
    <main className="main-background px-3 py-4" style={{ minHeight: '100vh' }}>
      <div className="container-xl">
        <div className="mb-4">
          <h2 className="heading-text mb-1">Allocated Ration</h2>
          <p className="secondary-text mb-0">Ration allocations for {user?.village || 'your village'}.</p>
        </div>

        {message && <div className="alert alert-light border" role="status">{message}</div>}

        <div className="form-container">
          {loading ? (
            <p className="secondary-text mb-0">Loading allocations...</p>
          ) : records.length === 0 ? (
            <p className="secondary-text mb-0">No ration allocations are recorded for your village.</p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead><tr className="table-header"><th className="p-3">Item</th><th className="p-3">Quantity</th><th className="p-3">Village Admin</th><th className="p-3">Date</th></tr></thead>
                <tbody>
                  {records.map((record) => (
                    <tr className="table-row" key={record.id}>
                      <td className="p-3 fw-semibold">{record.itemName}</td>
                      <td className="p-3">{record.quantity} {record.unit}</td>
                      <td className="p-3">{record.villageAdminName || '-'}</td>
                      <td className="p-3">{record.distributedAt ? new Date(record.distributedAt).toLocaleDateString() : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

export default AllocatedRation
