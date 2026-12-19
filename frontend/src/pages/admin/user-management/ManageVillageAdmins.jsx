import { useEffect, useState } from 'react'

const API_URL = 'https://digiration-api.onrender.com/users'

const emptyForm = {
  name: '',
  email: '',
  password: '',
  village: '',
}

const ManageVillageAdmins = () => {
  const [admins, setAdmins] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const loadAdmins = async () => {
    setLoading(true)
    setMessage('')

    try {
      const response = await fetch(API_URL)
      if (!response.ok) throw new Error(`Failed to load admins (${response.status})`)

      const users = await response.json()
      setAdmins(users.filter((user) => user.role === 'village-admin'))
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAdmins()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')

    const existingAdmin = admins.find(
      (admin) => admin.email.toLowerCase() === form.email.trim().toLowerCase() && admin.id !== editingId,
    )

    if (existingAdmin) {
      setMessage('A user with this email already exists.')
      return
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      village: form.village.trim(),
      role: 'village-admin',
    }

    try {
      const response = await fetch(editingId ? `${API_URL}/${editingId}` : API_URL, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) throw new Error(`Failed to save admin (${response.status})`)

      setMessage(editingId ? 'Village admin updated successfully.' : 'Village admin added successfully.')
      resetForm()
      await loadAdmins()
    } catch (error) {
      setMessage(error.message)
    }
  }

  const handleEdit = (admin) => {
    setEditingId(admin.id)
    setForm({
      name: admin.name,
      email: admin.email,
      password: admin.password,
      village: admin.village || '',
    })
    setMessage('')
  }

  const handleDelete = async (admin) => {
    if (!window.confirm(`Delete ${admin.name}?`)) return

    setMessage('')
    try {
      const response = await fetch(`${API_URL}/${admin.id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error(`Failed to delete admin (${response.status})`)

      setAdmins((current) => current.filter((item) => item.id !== admin.id))
      if (editingId === admin.id) resetForm()
      setMessage('Village admin deleted successfully.')
    } catch (error) {
      setMessage(error.message)
    }
  }

  const visibleAdmins = admins.filter((admin) => {
    const term = search.trim().toLowerCase()
    if (!term) return true

    return `${admin.name} ${admin.email} ${admin.village || ''}`.toLowerCase().includes(term)
  })

  return (
    <div className="main-background px-3 py-4" style={{ minHeight: '100vh' }}>
      <div className="container-xl">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="heading-text mb-1">Village Admin Management</h2>
            <p className="secondary-text mb-0">Add, edit, and remove village administrators.</p>
          </div>
        </div>

        {message && <div className="alert alert-light border" role="status">{message}</div>}

        <div className="row g-4">
          <div className="col-lg-4">
            <div className="form-container">
              <h4 className="heading-text mb-3">{editingId ? 'Edit Admin' : 'Add Admin'}</h4>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label" htmlFor="admin-name">Name</label>
                  <input id="admin-name" className="form-input" name="name" value={form.name} onChange={handleChange} required />
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="admin-email">Email</label>
                  <input id="admin-email" className="form-input" name="email" type="email" value={form.email} onChange={handleChange} required />
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="admin-password">Password</label>
                  <input id="admin-password" className="form-input" name="password" type="password" value={form.password} onChange={handleChange} required minLength="6" />
                </div>

                <div className="mb-4">
                  <label className="form-label" htmlFor="admin-village">Village</label>
                  <input id="admin-village" className="form-input" name="village" value={form.village} onChange={handleChange} required />
                </div>

                <div className="d-flex gap-2">
                  <button className="primary-button flex-grow-1" type="submit">
                    {editingId ? 'Save Changes' : 'Add Admin'}
                  </button>
                  {editingId && (
                    <button className="outline-button" type="button" onClick={resetForm}>Cancel</button>
                  )}
                </div>
              </form>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="form-container">
              <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
                <h4 className="heading-text mb-0">Village Admins</h4>
                <input
                  className="form-input"
                  style={{ maxWidth: '280px' }}
                  type="search"
                  placeholder="Search name, email, or village"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              {loading ? (
                <p className="secondary-text mb-0">Loading village admins...</p>
              ) : visibleAdmins.length === 0 ? (
                <p className="secondary-text mb-0">No village admins found.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr className="table-header">
                        <th className="p-3">Name</th>
                        <th className="p-3">Email</th>
                        <th className="p-3">Village</th>
                        <th className="p-3 text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleAdmins.map((admin) => (
                        <tr className="table-row" key={admin.id}>
                          <td className="p-3 fw-semibold">{admin.name}</td>
                          <td className="p-3">{admin.email}</td>
                          <td className="p-3">{admin.village || '-'}</td>
                          <td className="p-3 text-end">
                            <button className="outline-button py-2 px-3 me-2" type="button" onClick={() => handleEdit(admin)}>Edit</button>
                            <button className="secondary-button py-2 px-3" type="button" onClick={() => handleDelete(admin)}>Delete</button>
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
      </div>
    </div>
  )
}

export default ManageVillageAdmins
