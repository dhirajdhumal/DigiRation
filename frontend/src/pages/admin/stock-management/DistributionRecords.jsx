import { useEffect, useMemo, useState } from 'react'

const RECORDS_URL = 'https://digiration-api.onrender.com/distributionRecords'

const DistributionRecords = () => {
  const [records, setRecords] = useState([])
  const [search, setSearch] = useState('')
  const [village, setVillage] = useState('all')
  const [category, setCategory] = useState('all')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const loadRecords = async () => {
    setLoading(true)
    setMessage('')

    try {
      const response = await fetch(RECORDS_URL)
      if (!response.ok) {
        throw new Error(`Failed to load distribution records (${response.status})`)
      }

      const data = await response.json()
      setRecords(
        data.sort((a, b) => new Date(b.distributedAt) - new Date(a.distributedAt)),
      )
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRecords()
  }, [])

  const villages = useMemo(
    () => [...new Set(records.map((record) => record.village).filter(Boolean))].sort(),
    [records],
  )

  const categories = useMemo(
    () => [...new Set(records.map((record) => record.category).filter(Boolean))].sort(),
    [records],
  )

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase()

    return records.filter((record) => {
      const matchesVillage = village === 'all' || record.village === village
      const matchesCategory = category === 'all' || record.category === category
      const matchesSearch = !term || [
        record.itemName,
        record.village,
        record.villageAdminName,
        record.category,
        record.notes,
      ].some((value) => String(value || '').toLowerCase().includes(term))

      return matchesVillage && matchesCategory && matchesSearch
    })
  }, [records, search, village, category])

  const totalDistributed = filteredRecords.reduce(
    (total, record) => total + Number(record.quantity || 0),
    0,
  )

  const handleDelete = async (record) => {
    if (!window.confirm(`Delete the distribution record for ${record.itemName}?`)) return

    setMessage('')
    try {
      const response = await fetch(`${RECORDS_URL}/${record.id}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error(`Failed to delete distribution record (${response.status})`)
      }

      setRecords((current) => current.filter((item) => item.id !== record.id))
      setMessage('Distribution record deleted successfully.')
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <div className="main-background px-3 py-4" style={{ minHeight: '100vh' }}>
      <div className="container-xl">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="heading-text mb-1">Distribution Records</h2>
            <p className="secondary-text mb-0">Review village-wise ration distributions.</p>
          </div>
          <div className="card-background border rounded px-3 py-2 text-center">
            <strong className="heading-text d-block">{filteredRecords.length}</strong>
            <small className="secondary-text">Records</small>
          </div>
        </div>

        {message && <div className="alert alert-light border" role="status">{message}</div>}

        <div className="form-container mb-4">
          <div className="row g-3">
            <div className="col-lg-5">
              <label className="form-label" htmlFor="record-search">Search</label>
              <input
                id="record-search"
                className="form-input"
                type="search"
                placeholder="Item, village, admin, or notes"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div className="col-sm-6 col-lg-3">
              <label className="form-label" htmlFor="record-village">Village</label>
              <select
                id="record-village"
                className="form-input"
                value={village}
                onChange={(event) => setVillage(event.target.value)}
              >
                <option value="all">All villages</option>
                {villages.map((name) => <option key={name} value={name}>{name}</option>)}
              </select>
            </div>
            <div className="col-sm-6 col-lg-2">
              <label className="form-label" htmlFor="record-category">Category</label>
              <select
                id="record-category"
                className="form-input"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="all">All categories</option>
                {categories.map((name) => <option key={name} value={name}>{name}</option>)}
              </select>
            </div>
            <div className="col-lg-2 d-flex align-items-end">
              <div className="card-background border rounded p-2 w-100 text-center">
                <strong className="heading-text d-block">{totalDistributed}</strong>
                <small className="secondary-text">Units distributed</small>
              </div>
            </div>
          </div>
        </div>

        <div className="form-container">
          {loading ? (
            <p className="secondary-text mb-0">Loading distribution records...</p>
          ) : filteredRecords.length === 0 ? (
            <p className="secondary-text mb-0">No distribution records found.</p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr className="table-header">
                    <th className="p-3">Date</th>
                    <th className="p-3">Item</th>
                    <th className="p-3">Village</th>
                    <th className="p-3">Village Admin</th>
                    <th className="p-3">Quantity</th>
                    <th className="p-3">Notes</th>
                    <th className="p-3 text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((record) => (
                    <tr className="table-row" key={record.id}>
                      <td className="p-3">
                        {record.distributedAt
                          ? new Date(record.distributedAt).toLocaleString()
                          : '-'}
                      </td>
                      <td className="p-3">
                        <span className="fw-semibold d-block">{record.itemName}</span>
                        <small className="secondary-text">{record.category || '-'}</small>
                      </td>
                      <td className="p-3">{record.village || '-'}</td>
                      <td className="p-3">{record.villageAdminName || '-'}</td>
                      <td className="p-3 fw-semibold">{record.quantity} {record.unit}</td>
                      <td className="p-3" style={{ maxWidth: '220px' }}>{record.notes || '-'}</td>
                      <td className="p-3 text-end">
                        <button
                          className="secondary-button py-2 px-3"
                          type="button"
                          onClick={() => handleDelete(record)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DistributionRecords
