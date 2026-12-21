import { useCallback, useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../context/auth-context/AuthContextProvider'

const NOTIFICATIONS_URL = 'https://digiration-api.onrender.com/notifications'
const REFRESH_INTERVAL = 10000

const UserNotifications = () => {
  const { user } = useContext(AuthContext)
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const loadNotifications = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true)
      setMessage('')
    }

    try {
      const response = await fetch(NOTIFICATIONS_URL, { cache: 'no-store' })
      if (!response.ok) throw new Error(`Failed to load notifications (${response.status})`)

      const data = await response.json()
      setNotifications(data.filter((notification) =>
        notification.audience === 'all-users'
        || notification.audience === 'specific-village' && notification.village?.toLowerCase() === user?.village?.toLowerCase(),
      ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
    } catch (error) {
      setMessage(error.message)
    } finally {
      if (showLoading) setLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (!user) return

    loadNotifications()
    const intervalId = window.setInterval(() => loadNotifications(false), REFRESH_INTERVAL)

    return () => window.clearInterval(intervalId)
  }, [loadNotifications, user])

  return (
    <main className="main-background px-3 py-4" style={{ minHeight: '100vh' }}>
      <div className="container-xl">
        <div className="mb-4"><h2 className="heading-text mb-1">Notifications</h2><p className="secondary-text mb-0">Notices for you and your village. New notices appear within 10 seconds.</p></div>
        {message && <div className="alert alert-light border" role="status">{message}</div>}

        <div className="form-container">
          {loading ? (
            <p className="secondary-text mb-0">Loading notifications...</p>
          ) : notifications.length === 0 ? (
            <p className="secondary-text mb-0">No notifications for you right now.</p>
          ) : (
            <div className="d-flex flex-column gap-3">
              {notifications.map((notification) => (
                <article className="table-row border rounded p-3" key={notification.id}>
                  <h5 className="card-title mb-1">{notification.title}</h5>
                  <p className="card-description mb-1">{notification.message}</p>
                  {notification.createdAt && <small className="secondary-text">{new Date(notification.createdAt).toLocaleString()}</small>}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

export default UserNotifications
