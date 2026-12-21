import { useCallback, useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../context/auth-context/AuthContextProvider'

const COMPLAINTS_URL = 'https://digiration-api.onrender.com/complaints'
const REFRESH_INTERVAL = 10000

const FileComplaint = () => {
  const { user } = useContext(AuthContext)
  const [complaints, setComplaints] = useState([])
  const [form, setForm] = useState({ subject: '', description: '' })
  const [message, setMessage] = useState('')

  const loadComplaints = useCallback(async () => {
    try {
      const response = await fetch(COMPLAINTS_URL, { cache: 'no-store' })
      if (!response.ok) throw new Error(`Failed to load complaints (${response.status})`)

      const data = await response.json()
      setComplaints(data.filter((complaint) =>
        String(complaint.userId) === String(user?.id)
        || complaint.userEmail?.toLowerCase() === user?.email?.toLowerCase(),
      ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
    } catch (error) {
      setMessage(error.message)
    }
  }, [user])

  useEffect(() => {
    if (!user) return

    loadComplaints()
    const intervalId = window.setInterval(loadComplaints, REFRESH_INTERVAL)

    return () => window.clearInterval(intervalId)
  }, [loadComplaints, user])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')

    const payload = {
      userId: user?.id,
      userName: user?.name,
      userEmail: user?.email,
      village: user?.village || '',
      subject: form.subject.trim(),
      description: form.description.trim(),
      status: 'open',
      response: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      resolvedAt: null,
    }

    try {
      const response = await fetch(COMPLAINTS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) throw new Error(`Failed to file complaint (${response.status})`)

      setForm({ subject: '', description: '' })
      setMessage('Complaint filed successfully.')
      await loadComplaints()
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <main className="main-background px-3 py-4" style={{ minHeight: '100vh' }}>
      <div className="container-xl">
        <div className="mb-4"><h2 className="heading-text mb-1">File Complaint</h2><p className="secondary-text mb-0">Submit an issue and track your previous complaints. Status updates appear within 10 seconds.</p></div>
        {message && <div className="alert alert-light border" role="status">{message}</div>}

        <div className="row g-4">
          <div className="col-lg-5">
            <div className="form-container">
              <h4 className="heading-text mb-3">New Complaint</h4>
              <form onSubmit={handleSubmit}>
                <div className="mb-3"><label className="form-label" htmlFor="complaint-subject">Subject</label><input id="complaint-subject" className="form-input" value={form.subject} onChange={(event) => setForm((current) => ({ ...current, subject: event.target.value }))} required /></div>
                <div className="mb-3"><label className="form-label" htmlFor="complaint-description">Description</label><textarea id="complaint-description" className="form-input" rows="5" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} required /></div>
                <button className="primary-button w-100" type="submit">Submit Complaint</button>
              </form>
            </div>
          </div>
          <div className="col-lg-7">
            <div className="form-container">
              <h4 className="heading-text mb-3">My Complaints</h4>
              {complaints.length === 0 ? <p className="secondary-text mb-0">No complaints submitted.</p> : (
                <div className="d-flex flex-column gap-3">
                  {complaints.map((complaint) => (
                    <article className="table-row border rounded p-3" key={complaint.id}>
                      <div className="d-flex justify-content-between gap-3"><div><h6 className="card-title mb-1">{complaint.subject}</h6><p className="card-description mb-1">{complaint.description}</p>{complaint.response && <small className="secondary-text">Response: {complaint.response}</small>}</div><span className={complaint.status === 'resolved' ? 'badge text-bg-success' : 'badge text-bg-warning'}>{complaint.status || 'open'}</span></div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default FileComplaint
