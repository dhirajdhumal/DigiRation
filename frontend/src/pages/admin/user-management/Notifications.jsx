import { useEffect, useState } from 'react'

const USERS_URL = 'https://digiration-api.onrender.com/users'
const NOTIFICATIONS_URL = 'https://digiration-api.onrender.com/notifications'

const emptyForm = {
  title: '',
  message: '',
  audience: 'all-users',
  village: '',
}

const audienceLabels = {
  'all-users': 'All users',
  'village-admins': 'Village admins',
  'specific-village': 'Specific village',
}

const Notifications = () => {
  const [notifications, setNotifications] = useState([])
  const [users, setUsers] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const loadData = async () => {
    setLoading(true)
    setMessage('')

    try {
      const [notificationsResponse, usersResponse] = await Promise.all([
        fetch(NOTIFICATIONS_URL),
        fetch(USERS_URL),
      ])

      if (!notificationsResponse.ok) {
        throw new Error(`Failed to load notifications (${notificationsResponse.status})`)
      }

      if (!usersResponse.ok) {
        throw new Error(`Failed to load users (${usersResponse.status})`)
      }

      const [notificationsData, usersData] = await Promise.all([
        notificationsResponse.json(),
        usersResponse.json(),
      ])

      setNotifications(notificationsData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
      setUsers(usersData)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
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

    const payload = {
      title: form.title.trim(),
      message: form.message.trim(),
      audience: form.audience,
      village: form.audience === 'specific-village' ? form.village.trim() : '',
      createdAt: editingId
        ? notifications.find((notification) => notification.id === editingId)?.createdAt
        : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    try {
      const response = await fetch(editingId ? `${NOTIFICATIONS_URL}/${editingId}` : NOTIFICATIONS_URL, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error(`Failed to save notification (${response.status})`)
      }

      setMessage(editingId ? 'Notification updated successfully.' : 'Notification sent successfully.')
      resetForm()
      await loadData()
    } catch (error) {
      setMessage(error.message)
    }
  }

  const handleEdit = (notification) => {
    setEditingId(notification.id)
    setForm({
      title: notification.title,
      message: notification.message,
      audience: notification.audience || 'all-users',
      village: notification.village || '',
    })
    setMessage('')
  }

  const handleDelete = async (notification) => {
    if (!window.confirm(`Delete notification "${notification.title}"?`)) return

    setMessage('')
    try {
      const response = await fetch(`${NOTIFICATIONS_URL}/${notification.id}`, { method: 'DELETE' })
      if (!response.ok) {
        throw new Error(`Failed to delete notification (${response.status})`)
      }

      setNotifications((current) => current.filter((item) => item.id !== notification.id))
      if (editingId === notification.id) resetForm()
      setMessage('Notification deleted successfully.')
    } catch (error) {
      setMessage(error.message)
    }
  }

  const getRecipientCount = (notification) => {
    if (notification.audience === 'village-admins') {
      return users.filter((user) => user.role === 'village-admin').length
    }

    if (notification.audience === 'specific-village') {
      return users.filter((user) => user.village === notification.village).length
    }

    return users.filter((user) => user.role === 'user' || user.role === 'village-admin').length
  }

  const visibleNotifications = notifications.filter((notification) => {
    const term = search.trim().toLowerCase()
    if (!term) return true

    return `${notification.title} ${notification.message} ${notification.village || ''}`
      .toLowerCase()
      .includes(term)
  })

  return (
    <div className="main-background px-3 py-4" style={{ minHeight: '100vh' }}>
      <div className="container-xl">
        <div className="mb-4">
          <h2 className="heading-text mb-1">Notifications</h2>
          <p className="secondary-text mb-0">Create and manage notifications for platform users.</p>
        </div>

        {message && <div className="alert alert-light border" role="status">{message}</div>}

        <div className="row g-4">
          <div className="col-lg-4">
            <div className="form-container">
              <h4 className="heading-text mb-3">{editingId ? 'Edit Notification' : 'New Notification'}</h4>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label" htmlFor="notification-title">Title</label>
                  <input
                    id="notification-title"
                    className="form-input"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="notification-message">Message</label>
                  <textarea
                    id="notification-message"
                    className="form-input"
                    name="message"
                    rows="5"
                    value={form.message}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="notification-audience">Audience</label>
                  <select
                    id="notification-audience"
                    className="form-input"
                    name="audience"
                    value={form.audience}
                    onChange={handleChange}
                  >
                    <option value="all-users">All users</option>
                    <option value="village-admins">Village admins</option>
                    <option value="specific-village">Specific village</option>
                  </select>
                </div>

                {form.audience === 'specific-village' && (
                  <div className="mb-4">
                    <label className="form-label" htmlFor="notification-village">Village</label>
                    <input
                      id="notification-village"
                      className="form-input"
                      name="village"
                      value={form.village}
                      onChange={handleChange}
                      required
                    />
                  </div>
                )}

                <div className="d-flex gap-2">
                  <button className="primary-button flex-grow-1" type="submit">
                    {editingId ? 'Save Changes' : 'Send Notification'}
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
                <h4 className="heading-text mb-0">Sent Notifications</h4>
                <input
                  className="form-input"
                  style={{ maxWidth: '260px' }}
                  type="search"
                  placeholder="Search notifications"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              {loading ? (
                <p className="secondary-text mb-0">Loading notifications...</p>
              ) : visibleNotifications.length === 0 ? (
                <p className="secondary-text mb-0">No notifications found.</p>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {visibleNotifications.map((notification) => (
                    <article className="table-row border rounded p-3" key={notification.id}>
                      <div className="d-flex justify-content-between gap-3">
                        <div>
                          <h5 className="card-title mb-1">{notification.title}</h5>
                          <p className="card-description mb-2">{notification.message}</p>
                          <div className="d-flex flex-wrap gap-2">
                            <span className="badge text-bg-light border">
                              {audienceLabels[notification.audience] || 'All users'}
                              {notification.audience === 'specific-village' ? ` - ${notification.village}` : ''}
                            </span>
                            <span className="badge text-bg-light border">
                              {getRecipientCount(notification)} recipients
                            </span>
                            {notification.createdAt && (
                              <span className="badge text-bg-light border">
                                {new Date(notification.createdAt).toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="d-flex flex-column gap-2">
                          <button className="outline-button py-2 px-3" type="button" onClick={() => handleEdit(notification)}>Edit</button>
                          <button className="secondary-button py-2 px-3" type="button" onClick={() => handleDelete(notification)}>Delete</button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Notifications
