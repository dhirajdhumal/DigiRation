import { useCallback, useEffect, useMemo, useState } from 'react'

const USERS_URL = 'https://digiration-api.onrender.com/users'
const COMPLAINTS_URL = 'https://digiration-api.onrender.com/complaints'
const REFRESH_INTERVAL = 10000

const UserComplaints = () => {
  const [complaints, setComplaints] = useState([])
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(null)
  const [response, setResponse] = useState('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const loadData = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true)
      setMessage('')
    }

    try {
      const [complaintsResponse, usersResponse] = await Promise.all([
        fetch(COMPLAINTS_URL, { cache: 'no-store' }),
        fetch(USERS_URL, { cache: 'no-store' }),
      ])

      if (!complaintsResponse.ok) {
        throw new Error(`Failed to load complaints (${complaintsResponse.status})`)
      }

      if (!usersResponse.ok) {
        throw new Error(`Failed to load users (${usersResponse.status})`)
      }

      const [complaintsData, usersData] = await Promise.all([
        complaintsResponse.json(),
        usersResponse.json(),
      ])

      setComplaints(
        complaintsData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
      )
      setUsers(usersData)
    } catch (error) {
      setMessage(error.message)
    } finally {
      if (showLoading) setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
    const intervalId = window.setInterval(() => loadData(false), REFRESH_INTERVAL)

    return () => window.clearInterval(intervalId)
  }, [loadData])

  const getUser = (complaint) => {
    if (complaint.userId) {
      return users.find((user) => String(user.id) === String(complaint.userId))
    }

    return users.find((user) => user.email === complaint.userEmail)
  }

  const filteredComplaints = useMemo(() => {
    const term = search.trim().toLowerCase()

    return complaints.filter((complaint) => {
      const user = getUser(complaint)
      const matchesStatus = statusFilter === 'all' || (complaint.status || 'open') === statusFilter
      const matchesSearch = !term || [
        complaint.subject,
        complaint.description,
        complaint.userName,
        complaint.userEmail,
        complaint.village,
        user?.name,
        user?.email,
        user?.village,
      ].some((value) => String(value || '').toLowerCase().includes(term))

      return matchesStatus && matchesSearch
    })
  }, [complaints, users, search, statusFilter])

  const selectedComplaint = complaints.find((complaint) => complaint.id === selectedId)

  const openComplaint = (complaint) => {
    setSelectedId(complaint.id)
    setResponse(complaint.response || '')
    setMessage('')
  }

  const saveComplaint = async (complaint, status, adminResponse) => {
    setMessage('')

    try {
      const payload = {
        status,
        response: adminResponse,
        updatedAt: new Date().toISOString(),
        resolvedAt: status === 'resolved' ? new Date().toISOString() : null,
      }

      const apiResponse = await fetch(`${COMPLAINTS_URL}/${complaint.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!apiResponse.ok) {
        throw new Error(`Failed to update complaint (${apiResponse.status})`)
      }

      const updated = await apiResponse.json()
      setComplaints((current) =>
        current.map((item) => item.id === complaint.id ? { ...item, ...updated } : item),
      )
      setSelectedId(updated.id)
      setMessage(status === 'resolved' ? 'Complaint resolved successfully.' : 'Complaint response saved.')
    } catch (error) {
      setMessage(error.message)
    }
  }

  const handleSaveResponse = (status) => {
    if (!selectedComplaint) return

    if (!response.trim()) {
      setMessage('Enter a response before saving or resolving the complaint.')
      return
    }

    saveComplaint(selectedComplaint, status, response.trim())
  }

  const handleDelete = async (complaint) => {
    if (!window.confirm(`Delete complaint "${complaint.subject || 'Untitled'}"?`)) return

    setMessage('')
    try {
      const apiResponse = await fetch(`${COMPLAINTS_URL}/${complaint.id}`, { method: 'DELETE' })
      if (!apiResponse.ok) {
        throw new Error(`Failed to delete complaint (${apiResponse.status})`)
      }

      setComplaints((current) => current.filter((item) => item.id !== complaint.id))
      if (selectedId === complaint.id) {
        setSelectedId(null)
        setResponse('')
      }
      setMessage('Complaint deleted successfully.')
    } catch (error) {
      setMessage(error.message)
    }
  }

  const openCount = complaints.filter((item) => (item.status || 'open') === 'open').length
  const resolvedCount = complaints.filter((item) => item.status === 'resolved').length

  return (
    <div className="main-background px-3 py-4" style={{ minHeight: '100vh' }}>
      <div className="container-xl">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="heading-text mb-1">User Complaints</h2>
            <p className="secondary-text mb-0">Review, respond to, and resolve user complaints. New complaints appear within 10 seconds.</p>
          </div>
          <div className="d-flex gap-2">
            <div className="card-background border rounded px-3 py-2 text-center">
              <strong className="heading-text d-block">{openCount}</strong>
              <small className="secondary-text">Open</small>
            </div>
            <div className="card-background border rounded px-3 py-2 text-center">
              <strong className="heading-text d-block">{resolvedCount}</strong>
              <small className="secondary-text">Resolved</small>
            </div>
          </div>
        </div>

        {message && <div className="alert alert-light border" role="status">{message}</div>}

        <div className="form-container mb-4">
          <div className="row g-3">
            <div className="col-md-8">
              <label className="form-label" htmlFor="complaint-search">Search</label>
              <input
                id="complaint-search"
                className="form-input"
                type="search"
                placeholder="Subject, user, email, village, or description"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="complaint-status">Status</label>
              <select
                id="complaint-status"
                className="form-input"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="all">All complaints</option>
                <option value="open">Open</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="form-container">Loading complaints...</div>
        ) : (
          <div className="row g-4">
            <div className="col-lg-7">
              <div className="form-container">
                <h4 className="heading-text mb-3">Complaints</h4>
                {filteredComplaints.length === 0 ? (
                  <p className="secondary-text mb-0">No complaints found.</p>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {filteredComplaints.map((complaint) => {
                      const user = getUser(complaint)
                      const status = complaint.status || 'open'

                      return (
                        <article
                          className={`table-row border rounded p-3 ${selectedId === complaint.id ? 'border-dark' : ''}`}
                          key={complaint.id}
                        >
                          <div className="d-flex justify-content-between gap-3">
                            <button
                              className="border-0 bg-transparent text-start flex-grow-1 p-0"
                              type="button"
                              onClick={() => openComplaint(complaint)}
                            >
                              <div className="d-flex align-items-center gap-2 mb-1">
                                <h5 className="card-title mb-0">{complaint.subject || 'Untitled complaint'}</h5>
                                <span className={status === 'resolved' ? 'badge text-bg-success' : 'badge text-bg-warning'}>
                                  {status}
                                </span>
                              </div>
                              <p className="card-description mb-2">
                                {complaint.description || 'No description provided.'}
                              </p>
                              <small className="secondary-text">
                                {complaint.userName || user?.name || complaint.userEmail || 'Unknown user'}
                                {' - '}{complaint.village || user?.village || 'Village unknown'}
                                {' - '}{complaint.createdAt ? new Date(complaint.createdAt).toLocaleString() : 'Date unknown'}
                              </small>
                            </button>
                            <button
                              className="secondary-button align-self-start py-2 px-3"
                              type="button"
                              onClick={() => handleDelete(complaint)}
                            >
                              Delete
                            </button>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-5">
              <div className="form-container">
                {selectedComplaint ? (
                  (() => {
                    const user = getUser(selectedComplaint)

                    return (
                      <>
                        <h4 className="heading-text mb-3">Complaint Details</h4>
                        <div className="mb-3">
                          <p className="form-label mb-1">Subject</p>
                          <p className="card-title fw-semibold mb-0">{selectedComplaint.subject || 'Untitled complaint'}</p>
                        </div>
                        <div className="mb-3">
                          <p className="form-label mb-1">Submitted by</p>
                          <p className="mb-0">{selectedComplaint.userName || user?.name || 'Unknown user'}</p>
                          <small className="secondary-text">
                            {selectedComplaint.userEmail || user?.email || '-'}
                          </small>
                        </div>
                        <div className="mb-3">
                          <p className="form-label mb-1">Village</p>
                          <p className="mb-0">{selectedComplaint.village || user?.village || 'Unknown'}</p>
                        </div>
                        <div className="mb-4">
                          <p className="form-label mb-1">Description</p>
                          <p className="mb-0">{selectedComplaint.description || 'No description provided.'}</p>
                        </div>

                        <label className="form-label" htmlFor="complaint-response">Admin response</label>
                        <textarea
                          id="complaint-response"
                          className="form-input mb-3"
                          rows="5"
                          value={response}
                          onChange={(event) => setResponse(event.target.value)}
                          placeholder="Enter your response to the user"
                        />

                        <div className="d-flex gap-2">
                          <button
                            className="outline-button flex-grow-1"
                            type="button"
                            onClick={() => handleSaveResponse('open')}
                          >
                            Save Response
                          </button>
                          <button
                            className="primary-button flex-grow-1"
                            type="button"
                            onClick={() => handleSaveResponse('resolved')}
                          >
                            Resolve
                          </button>
                        </div>
                      </>
                    )
                  })()
                ) : (
                  <div>
                    <h4 className="heading-text mb-2">Complaint Details</h4>
                    <p className="secondary-text mb-0">Select a complaint to view and respond.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default UserComplaints
