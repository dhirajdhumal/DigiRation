import { useContext, useEffect, useMemo, useState } from 'react'
import { AuthContext } from '../../context/auth-context/AuthContextProvider'

const RECORDS_URL = 'https://digiration-api.onrender.com/distributionRecords'
const REFRESH_INTERVAL = 10000

const AllocatedRation = () => {
  const { user } = useContext(AuthContext)
  const [records, setRecords] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const loadRecords = async (showLoading = true) => {
      if (showLoading) {
        setLoading(true)
        setMessage('')
      }

      try {
        const response = await fetch(RECORDS_URL, { cache: 'no-store' })
        if (!response.ok) throw new Error(`Failed to load allocations (${response.status})`)

        const data = await response.json()
        setRecords(data.filter((record) =>
          record.recipientUserId
            ? String(record.recipientUserId) === String(user?.id)
            : record.village?.toLowerCase() === user?.village?.toLowerCase(),
        ).sort((a, b) => new Date(b.distributedAt) - new Date(a.distributedAt)))
      } catch (error) {
        setMessage(error.message)
      } finally {
        if (showLoading) setLoading(false)
      }
    }

    if (!user) return

    loadRecords()
    const intervalId = window.setInterval(() => loadRecords(false), REFRESH_INTERVAL)

    return () => window.clearInterval(intervalId)
  }, [user])

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return records

    return records.filter((record) => {
      const date = record.distributedAt ? new Date(record.distributedAt) : null
      const values = [
        record.itemName,
        record.category,
        record.recipientUserId ? 'issued to you' : 'village allocation',
        record.villageAdminName,
        record.village,
        date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString() : 'date unknown',
        record.distributedAt,
      ]

      return values.some((value) => String(value || '').toLowerCase().includes(term))
    })
  }, [records, search])

  const recordsByDate = useMemo(() => {
    const groups = new Map()

    filteredRecords.forEach((record) => {
      const date = record.distributedAt ? new Date(record.distributedAt) : null
      const dateLabel = date && !Number.isNaN(date.getTime())
        ? date.toLocaleDateString()
        : 'Date unknown'
      const dateRecords = groups.get(dateLabel) || []
      dateRecords.push(record)
      groups.set(dateLabel, dateRecords)
    })

    return [...groups.entries()].map(([date, dateRecords]) => ({ date, records: dateRecords }))
  }, [filteredRecords])

  return (
    <main className="main-background px-3 py-4" style={{ minHeight: '100vh' }}>
      <div className="container-xl">
        <div className="mb-4">
          <h2 className="heading-text mb-1">Allocated Ration</h2>
          <p className="secondary-text mb-0">Village allocations and ration issued to you in {user?.village || 'your village'}.</p>
        </div>

        {message && <div className="alert alert-light border" role="status">{message}</div>}

        {loading ? (
          <div className="form-container"><p className="secondary-text mb-0">Loading allocations...</p></div>
        ) : records.length === 0 ? (
          <div className="form-container"><p className="secondary-text mb-0">No ration allocations are recorded for your village.</p></div>
        ) : (
          <>
            <div className="form-container mb-4">
              <label className="form-label" htmlFor="allocations-search">Search allocations</label>
              <input
                id="allocations-search"
                className="form-input"
                type="search"
                placeholder="Search by date, item, category, or village admin"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            {recordsByDate.length === 0 ? (
              <div className="form-container"><p className="secondary-text mb-0">No allocations match your search.</p></div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {recordsByDate.map(({ date, records: dateRecords }) => (
                  <section className="form-container" key={date}>
                    <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
                      <h3 className="heading-text mb-0">{date}</h3>
                      <span className="badge text-bg-light border">
                        {dateRecords.length} {dateRecords.length === 1 ? 'allocation' : 'allocations'}
                      </span>
                    </div>
                    <div className="d-flex flex-column gap-2">
                      {dateRecords.map((record) => (
                        <article className="table-row border rounded p-3" key={record.id}>
                          <div className="d-flex justify-content-between flex-wrap gap-2">
                            <div>
                              <h5 className="card-title mb-1">{record.itemName || 'Ration item'}</h5>
                              <p className="secondary-text mb-1">
                                {record.recipientUserId ? 'Issued to you' : 'Village allocation'}
                                {' · '}{record.villageAdminName || 'Village admin unknown'}
                              </p>
                              {record.category && <small className="secondary-text">{record.category}</small>}
                            </div>
                            <strong>{record.quantity} {record.unit}</strong>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  )
}

export default AllocatedRation
