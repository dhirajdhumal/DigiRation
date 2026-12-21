import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../context/auth-context/AuthContextProvider'

const SLOTS_URL = 'https://digiration-api.onrender.com/collectionSlots'
const REFRESH_INTERVAL = 10000

const CollectionSlot = () => {
  const { user } = useContext(AuthContext)
  const [slots, setSlots] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const loadSlots = async (showLoading = true) => {
      if (showLoading) setMessage('')

      try {
        const response = await fetch(SLOTS_URL, { cache: 'no-store' })
        if (!response.ok) {
          throw new Error(`Failed to load collection slots (${response.status})`)
        }

        const data = await response.json()
        setSlots(data
          .filter((slot) =>
            String(slot.userId) === String(user?.id)
            && slot.createdByRole === 'village-admin',
          )
          .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)))
      } catch (error) {
        setMessage(error.message)
      } finally {
        if (showLoading) setLoading(false)
      }
    }

    if (!user) return

    loadSlots()
    const intervalId = window.setInterval(() => loadSlots(false), REFRESH_INTERVAL)

    return () => window.clearInterval(intervalId)
  }, [user])

  return (
    <main className="main-background px-3 py-4" style={{ minHeight: '100vh' }}>
      <div className="container-xl">
        <div className="mb-4">
          <h2 className="heading-text mb-1">Collection Slot</h2>
          <p className="secondary-text mb-0">Your village admin assigns your collection date and time. Please arrive during your scheduled slot.</p>
        </div>

        {message && <div className="alert alert-light border" role="status">{message}</div>}

        <div className="form-container">
          <h4 className="heading-text mb-3">Your assigned slots</h4>
          {loading ? (
            <p className="secondary-text mb-0">Loading assigned slots...</p>
          ) : slots.length === 0 ? (
            <p className="secondary-text mb-0">No collection slot has been assigned yet. Your village admin will schedule one for you.</p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead><tr className="table-header"><th className="p-3">Date</th><th className="p-3">Time</th><th className="p-3">Status</th></tr></thead>
                <tbody>{slots.map((slot) => <tr className="table-row" key={slot.id}><td className="p-3">{slot.date}</td><td className="p-3">{slot.time}</td><td className="p-3">{slot.status}</td></tr>)}</tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

export default CollectionSlot
