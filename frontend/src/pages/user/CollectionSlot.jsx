import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../context/auth-context/AuthContextProvider'

const SLOTS_URL = 'https://digiration-api.onrender.com/collectionSlots'

const CollectionSlot = () => {
  const { user } = useContext(AuthContext)
  const [slots, setSlots] = useState([])
  const [form, setForm] = useState({ date: '', time: '09:00 AM - 11:00 AM' })
  const [message, setMessage] = useState('')

  useEffect(() => {
    const loadSlots = async () => {
      let remoteSlots = []

      try {
        const response = await fetch(SLOTS_URL)
        if (response.ok) {
          const data = await response.json()
          remoteSlots = data.filter((slot) => String(slot.userId) === String(user?.id))
        }
      } catch {
        remoteSlots = []
      }

      const localSlots = JSON.parse(localStorage.getItem(`collectionSlots-${user?.id}`) || '[]')
      setSlots([...remoteSlots, ...localSlots])
    }

    if (user) loadSlots()
  }, [user])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')

    const payload = {
      userId: user?.id,
      userName: user?.name,
      email: user?.email,
      village: user?.village || '',
      date: form.date,
      time: form.time,
      status: 'Booked',
      createdAt: new Date().toISOString(),
    }

    try {
      const response = await fetch(SLOTS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (response.status === 404) {
        const localSlot = { id: `local-${Date.now()}`, ...payload }
        const key = `collectionSlots-${user?.id}`
        const existing = JSON.parse(localStorage.getItem(key) || '[]')
        localStorage.setItem(key, JSON.stringify([...existing, localSlot]))
        setSlots((current) => [...current, localSlot])
        setMessage('Collection slot booked successfully.')
      } else {
        if (!response.ok) throw new Error(`Failed to book collection slot (${response.status})`)
        const saved = await response.json()
        setSlots((current) => [...current, saved])
        setMessage('Collection slot booked successfully.')
      }

      setForm({ date: '', time: '09:00 AM - 11:00 AM' })
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <main className="main-background px-3 py-4" style={{ minHeight: '100vh' }}>
      <div className="container-xl">
        <div className="mb-4">
          <h2 className="heading-text mb-1">Collection Slot</h2>
          <p className="secondary-text mb-0">Choose a date and time for ration collection.</p>
        </div>

        {message && <div className="alert alert-light border" role="status">{message}</div>}

        <div className="form-container mb-4">
          <form onSubmit={handleSubmit}>
            <div className="row g-3 align-items-end">
              <div className="col-md-4">
                <label className="form-label" htmlFor="slot-date">Collection date</label>
                <input id="slot-date" className="form-input" type="date" min={new Date().toISOString().split('T')[0]} value={form.date} onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))} required />
              </div>
              <div className="col-md-5">
                <label className="form-label" htmlFor="slot-time">Collection time</label>
                <select id="slot-time" className="form-input" value={form.time} onChange={(event) => setForm((current) => ({ ...current, time: event.target.value }))}>
                  <option>09:00 AM - 11:00 AM</option>
                  <option>11:00 AM - 01:00 PM</option>
                  <option>02:00 PM - 04:00 PM</option>
                </select>
              </div>
              <div className="col-md-3"><button className="primary-button w-100" type="submit">Book Slot</button></div>
            </div>
          </form>
        </div>

        <div className="form-container">
          <h4 className="heading-text mb-3">My Slots</h4>
          {slots.length === 0 ? (
            <p className="secondary-text mb-0">No collection slots booked.</p>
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
