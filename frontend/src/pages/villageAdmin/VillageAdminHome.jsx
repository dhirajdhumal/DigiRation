import { useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { AuthContext } from '../../context/auth-context/AuthContextProvider'

const API_BASE = 'https://digiration-api.onrender.com'
const USERS_URL = `${API_BASE}/users`
const RECORDS_URL = `${API_BASE}/distributionRecords`
const NOTIFICATIONS_URL = `${API_BASE}/notifications`
const SLOTS_URL = `${API_BASE}/collectionSlots`
const REFRESH_INTERVAL = 10000

const emptyAllocation = { stockId: '', userId: '', quantity: '', notes: '' }
const emptyNotification = { title: '', message: '' }
const emptySlot = { userId: '', date: '', time: '09:00 AM - 11:00 AM' }
const sections = ['Overview', 'Allocate ration', 'Notifications', 'Distribution records', 'Collection slots']
const timeOptions = ['09:00 AM - 11:00 AM', '11:00 AM - 01:00 PM', '02:00 PM - 04:00 PM']

const normalize = (value) => String(value || '').trim().toLowerCase()

const sameVillage = (record, village) => normalize(record.village) === normalize(village)

const getAvailableQuantity = (records, village, stockId) => {
  const villageRecords = records.filter((record) =>
    sameVillage(record, village) && String(record.stockId) === String(stockId),
  )
  const received = villageRecords
    .filter((record) => !record.recipientUserId)
    .reduce((total, record) => total + Number(record.quantity || 0), 0)
  const issued = villageRecords
    .filter((record) => Boolean(record.recipientUserId))
    .reduce((total, record) => total + Number(record.quantity || 0), 0)

  return Math.max(0, received - issued)
}

const DistributionDateGroups = ({ groups, emptyMessage }) => (
  groups.length === 0 ? (
    <div className="form-container"><p className="secondary-text mb-0">{emptyMessage}</p></div>
  ) : (
    <div className="d-flex flex-column gap-3">
      {groups.map(({ date, records: dateRecords }) => (
        <article className="form-container" key={date}>
          <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
            <h4 className="heading-text mb-0">{date}</h4>
            <span className="badge text-bg-light border">
              {dateRecords.length} {dateRecords.length === 1 ? 'record' : 'records'}
            </span>
          </div>
          <div className="d-flex flex-column gap-2">
            {dateRecords.map((record) => (
              <div className="table-row border rounded p-3" key={record.id}>
                <div className="d-flex justify-content-between flex-wrap gap-2">
                  <div>
                    <strong className="card-title">{record.itemName || 'Ration item'}</strong>
                    <div className="secondary-text">
                      {record.recipientUserName ? `Issued to ${record.recipientUserName}` : 'Received from platform admin'}
                    </div>
                    {record.notes && <small className="secondary-text">{record.notes}</small>}
                  </div>
                  <strong>{record.quantity} {record.unit}</strong>
                </div>
              </div>
            ))}
          </div>
        </article>
      ))}
    </div>
  )
)

const VillageAdminHome = () => {
  const { user } = useContext(AuthContext)
  const [users, setUsers] = useState([])
  const [records, setRecords] = useState([])
  const [notifications, setNotifications] = useState([])
  const [slots, setSlots] = useState([])
  const [activeSection, setActiveSection] = useState('Overview')
  const [allocationForm, setAllocationForm] = useState(emptyAllocation)
  const [notificationForm, setNotificationForm] = useState(emptyNotification)
  const [slotForm, setSlotForm] = useState(emptySlot)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [minimumSlotDate] = useState(() => new Date().toISOString().split('T')[0])

  const loadData = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true)
      setMessage('')
    }

    try {
      const responses = await Promise.all([
        fetch(USERS_URL, { cache: 'no-store' }),
        fetch(RECORDS_URL, { cache: 'no-store' }),
        fetch(NOTIFICATIONS_URL, { cache: 'no-store' }),
        fetch(SLOTS_URL, { cache: 'no-store' }),
      ])
      const failedResponse = responses.find((response) => !response.ok)

      if (failedResponse) {
        throw new Error(`Failed to load dashboard data (${failedResponse.status})`)
      }

      const [usersData, recordsData, notificationsData, slotsData] = await Promise.all(
        responses.map((response) => response.json()),
      )

      setUsers(usersData)
      setRecords(recordsData)
      setNotifications(notificationsData)
      setSlots(slotsData)
    } catch (error) {
      setMessage(error.message)
    } finally {
      if (showLoading) setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (user?.role !== 'village-admin') return

    loadData()
    const intervalId = window.setInterval(() => loadData(false), REFRESH_INTERVAL)

    return () => window.clearInterval(intervalId)
  }, [loadData, user?.role])

  const villageUsers = useMemo(
    () => users.filter((item) => item.role === 'user' && sameVillage(item, user?.village))
      .sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''))),
    [users, user?.village],
  )

  const villageRecords = useMemo(
    () => records
      .filter((record) => sameVillage(record, user?.village))
      .sort((a, b) => new Date(b.distributedAt) - new Date(a.distributedAt)),
    [records, user?.village],
  )

  const recordsByDate = useMemo(() => {
    const groups = new Map()

    villageRecords.forEach((record) => {
      const date = record.distributedAt ? new Date(record.distributedAt) : null
      const dateKey = date && !Number.isNaN(date.getTime())
        ? date.toLocaleDateString()
        : 'Date unknown'
      const group = groups.get(dateKey) || []
      group.push(record)
      groups.set(dateKey, group)
    })

    return [...groups.entries()].map(([date, dateRecords]) => ({ date, records: dateRecords }))
  }, [villageRecords])

  const inventory = useMemo(() => {
    const items = new Map()

    villageRecords
      .filter((record) => !record.recipientUserId)
      .forEach((record) => {
        const key = String(record.stockId || record.itemName)
        const item = items.get(key) || {
          stockId: record.stockId,
          itemName: record.itemName || 'Ration item',
          category: record.category || '',
          unit: record.unit || '',
          received: 0,
        }
        item.received += Number(record.quantity || 0)
        items.set(key, item)
      })

    return [...items.values()]
      .map((item) => ({
        ...item,
        available: getAvailableQuantity(villageRecords, user?.village, item.stockId),
      }))
      .sort((a, b) => a.itemName.localeCompare(b.itemName))
  }, [villageRecords, user?.village])

  const adminNotifications = useMemo(
    () => notifications
      .filter((notification) =>
        notification.createdByRole !== 'village-admin'
        && (
          notification.audience === 'all-users'
          || notification.audience === 'village-admins'
          || notification.audience === 'specific-village'
            && normalize(notification.village) === normalize(user?.village)
        ),
      )
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [notifications, user?.village],
  )

  const sentNotifications = useMemo(
    () => notifications
      .filter((notification) =>
        notification.createdByRole === 'village-admin'
        && String(notification.createdByUserId) === String(user?.id),
      )
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [notifications, user?.id],
  )

  const villageSlots = useMemo(
    () => slots
      .filter((slot) => sameVillage(slot, user?.village))
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)),
    [slots, user?.village],
  )

  const selectedStock = inventory.find(
    (item) => String(item.stockId) === String(allocationForm.stockId),
  )
  const selectedRecipient = villageUsers.find(
    (item) => String(item.id) === String(allocationForm.userId),
  )
  const selectedSlotUser = villageUsers.find(
    (item) => String(item.id) === String(slotForm.userId),
  )

  const handleAllocationSubmit = async (event) => {
    event.preventDefault()
    setMessage('')

    const quantity = Number(allocationForm.quantity)
    if (!selectedStock || !selectedRecipient) {
      setMessage('Select an item and a user from your assigned village.')
      return
    }
    if (!Number.isFinite(quantity) || quantity <= 0) {
      setMessage('Enter a quantity greater than zero.')
      return
    }

    setSubmitting(true)
    try {
      const latestResponse = await fetch(RECORDS_URL, { cache: 'no-store' })
      if (!latestResponse.ok) {
        throw new Error(`Failed to verify village stock (${latestResponse.status})`)
      }
      const latestRecords = await latestResponse.json()
      const available = getAvailableQuantity(latestRecords, user.village, selectedStock.stockId)

      if (quantity > available) {
        throw new Error(`Only ${available} ${selectedStock.unit} is available for this village.`)
      }

      const response = await fetch(RECORDS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recordType: 'user-distribution',
          stockId: selectedStock.stockId,
          itemName: selectedStock.itemName,
          category: selectedStock.category,
          quantity,
          unit: selectedStock.unit,
          village: user.village,
          villageAdminId: user.id,
          villageAdminName: user.name,
          recipientUserId: selectedRecipient.id,
          recipientUserName: selectedRecipient.name,
          notes: allocationForm.notes.trim(),
          distributedAt: new Date().toISOString(),
        }),
      })
      if (!response.ok) {
        throw new Error(`Failed to allocate ration (${response.status})`)
      }

      setAllocationForm(emptyAllocation)
      setMessage(`Allocated ${quantity} ${selectedStock.unit} of ${selectedStock.itemName} to ${selectedRecipient.name}.`)
      await loadData(false)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleNotificationSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    setSubmitting(true)

    try {
      const now = new Date().toISOString()
      const response = await fetch(NOTIFICATIONS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...notificationForm,
          title: notificationForm.title.trim(),
          message: notificationForm.message.trim(),
          audience: 'specific-village',
          village: user.village,
          createdByUserId: user.id,
          createdByRole: 'village-admin',
          createdAt: now,
          updatedAt: now,
        }),
      })
      if (!response.ok) {
        throw new Error(`Failed to send village notification (${response.status})`)
      }

      setNotificationForm(emptyNotification)
      setMessage(`Notification sent to users in ${user.village}.`)
      await loadData(false)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleSlotSubmit = async (event) => {
    event.preventDefault()
    setMessage('')

    if (!selectedSlotUser) {
      setMessage('Select a user from your assigned village.')
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch(SLOTS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: selectedSlotUser.id,
          userName: selectedSlotUser.name,
          email: selectedSlotUser.email,
          village: user.village,
          date: slotForm.date,
          time: slotForm.time,
          status: 'Scheduled',
          createdByUserId: user.id,
          createdByRole: 'village-admin',
          createdAt: new Date().toISOString(),
        }),
      })
      if (!response.ok) {
        throw new Error(`Failed to schedule collection slot (${response.status})`)
      }

      setSlotForm(emptySlot)
      setMessage(`Collection slot scheduled for ${selectedSlotUser.name}.`)
      await loadData(false)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (!user || user.role !== 'village-admin') {
    return (
      <main className="main-background d-flex align-items-center justify-content-center px-3" style={{ minHeight: '100vh' }}>
        <div className="form-container text-center">
          <h3 className="heading-text">Access Denied</h3>
          <p className="secondary-text mb-0">Sign in with a village administrator account to continue.</p>
        </div>
      </main>
    )
  }

  return (
    <main className="main-background px-3 py-4" style={{ minHeight: '100vh' }}>
      <div className="container-xl">
        <div className="mb-4">
          <p className="secondary-text mb-1">Village administration</p>
          <h2 className="heading-text mb-1">Village Admin Dashboard</h2>
          <p className="secondary-text mb-0">Managing {user.village || 'an unassigned village'}</p>
        </div>

        {message && <div className="alert alert-light border" role="status">{message}</div>}

        {!user.village ? (
          <div className="alert alert-warning" role="alert">Your account has no village assigned. Contact the platform administrator.</div>
        ) : loading ? (
          <div className="form-container">Loading village dashboard...</div>
        ) : (
          <>
            <nav className="d-flex flex-wrap gap-2 mb-4" aria-label="Village admin sections">
              {sections.map((section) => (
                <button
                  className={activeSection === section ? 'primary-button' : 'outline-button'}
                  type="button"
                  key={section}
                  onClick={() => setActiveSection(section)}
                >
                  {section}
                </button>
              ))}
            </nav>

            {activeSection === 'Overview' && (
              <>
                <div className="row g-3 mb-4">
                  <div className="col-6 col-lg-3">
                    <div className="form-container text-center h-100 py-3">
                      <strong className="heading-text fs-3 d-block">{villageUsers.length}</strong>
                      <span className="secondary-text">Village users</span>
                    </div>
                  </div>
                  <div className="col-6 col-lg-3">
                    <div className="form-container text-center h-100 py-3">
                      <strong className="heading-text fs-3 d-block">{inventory.filter((item) => item.available > 0).length}</strong>
                      <span className="secondary-text">Available ration items</span>
                    </div>
                  </div>
                  <div className="col-6 col-lg-3">
                    <div className="form-container text-center h-100 py-3">
                      <strong className="heading-text fs-3 d-block">{villageRecords.length}</strong>
                      <span className="secondary-text">Distribution records</span>
                    </div>
                  </div>
                  <div className="col-6 col-lg-3">
                    <div className="form-container text-center h-100 py-3">
                      <strong className="heading-text fs-3 d-block">{villageSlots.length}</strong>
                      <span className="secondary-text">Collection slots</span>
                    </div>
                  </div>
                </div>

                <div className="form-container">
                  <h3 className="heading-text mb-3">Ration available to distribute</h3>
                  {inventory.length === 0 ? (
                    <p className="secondary-text mb-0">No ration has been allocated to your village yet.</p>
                  ) : (
                    <div className="table-responsive">
                      <table className="table align-middle mb-0">
                        <thead><tr className="table-header"><th className="p-3">Item</th><th className="p-3">Received</th><th className="p-3">Available</th></tr></thead>
                        <tbody>{inventory.map((item) => (
                          <tr className="table-row" key={item.stockId || item.itemName}>
                            <td className="p-3 fw-semibold">{item.itemName}</td>
                            <td className="p-3">{item.received} {item.unit}</td>
                            <td className="p-3">{item.available} {item.unit}</td>
                          </tr>
                        ))}</tbody>
                      </table>
                    </div>
                  )}
                </div>

                <section className="mt-4">
                  <h3 className="heading-text mb-3">Ration distribution by date</h3>
                  <DistributionDateGroups
                    groups={recordsByDate}
                    emptyMessage="No distribution records for your village yet."
                  />
                </section>
              </>
            )}

            {activeSection === 'Allocate ration' && (
              <div className="row g-4">
                <div className="col-lg-7">
                  <div className="form-container">
                    <h3 className="heading-text mb-3">Allocate ration to a user</h3>
                    <p className="secondary-text">Only users registered in {user.village} are listed. Allocations reduce this village&apos;s available balance.</p>
                    {villageUsers.length === 0 ? (
                      <p className="secondary-text mb-0">No users are currently assigned to this village.</p>
                    ) : (
                      <form onSubmit={handleAllocationSubmit}>
                        <div className="mb-3">
                          <label className="form-label" htmlFor="ration-user">Village user</label>
                          <select id="ration-user" className="form-input" value={allocationForm.userId} onChange={(event) => setAllocationForm((current) => ({ ...current, userId: event.target.value }))} required>
                            <option value="">Select a user</option>
                            {villageUsers.map((item) => <option key={item.id} value={item.id}>{item.name} - {item.email}</option>)}
                          </select>
                        </div>
                        <div className="mb-3">
                          <label className="form-label" htmlFor="ration-item">Ration item</label>
                          <select id="ration-item" className="form-input" value={allocationForm.stockId} onChange={(event) => setAllocationForm((current) => ({ ...current, stockId: event.target.value }))} required>
                            <option value="">Select an available item</option>
                            {inventory.filter((item) => item.available > 0).map((item) => (
                              <option key={item.stockId || item.itemName} value={item.stockId}>
                                {item.itemName} - {item.available} {item.unit} available
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="mb-3">
                          <label className="form-label" htmlFor="ration-quantity">Quantity{selectedStock ? ` (${selectedStock.unit})` : ''}</label>
                          <input id="ration-quantity" className="form-input" type="number" min="0.01" step="0.01" max={selectedStock?.available || undefined} value={allocationForm.quantity} onChange={(event) => setAllocationForm((current) => ({ ...current, quantity: event.target.value }))} required />
                        </div>
                        <div className="mb-4">
                          <label className="form-label" htmlFor="ration-notes">Notes</label>
                          <textarea id="ration-notes" className="form-input" rows="3" value={allocationForm.notes} onChange={(event) => setAllocationForm((current) => ({ ...current, notes: event.target.value }))} placeholder="Optional distribution notes" />
                        </div>
                        <button className="primary-button w-100" type="submit" disabled={submitting || villageUsers.length === 0 || inventory.every((item) => item.available <= 0)}>
                          {submitting ? 'Allocating...' : 'Allocate Ration'}
                        </button>
                      </form>
                    )}
                  </div>
                </div>
                <div className="col-lg-5">
                  <div className="form-container h-100">
                    <h3 className="heading-text mb-3">Village balance</h3>
                    {inventory.length === 0 ? <p className="secondary-text mb-0">No allocations received.</p> : inventory.map((item) => (
                      <div className="d-flex justify-content-between gap-3 border-bottom py-2" key={item.stockId || item.itemName}>
                        <span>{item.itemName}</span><strong>{item.available} {item.unit}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'Notifications' && (
              <div className="row g-4">
                <div className="col-lg-5">
                  <div className="form-container">
                    <h3 className="heading-text mb-3">Notify {user.village}</h3>
                    <p className="secondary-text">This notice is sent only to users in your assigned village.</p>
                    <form onSubmit={handleNotificationSubmit}>
                      <div className="mb-3">
                        <label className="form-label" htmlFor="village-notice-title">Title</label>
                        <input id="village-notice-title" className="form-input" value={notificationForm.title} onChange={(event) => setNotificationForm((current) => ({ ...current, title: event.target.value }))} required />
                      </div>
                      <div className="mb-4">
                        <label className="form-label" htmlFor="village-notice-message">Message</label>
                        <textarea id="village-notice-message" className="form-input" rows="4" value={notificationForm.message} onChange={(event) => setNotificationForm((current) => ({ ...current, message: event.target.value }))} required />
                      </div>
                      <button className="primary-button w-100" type="submit" disabled={submitting}>
                        {submitting ? 'Sending...' : 'Send Village Notice'}
                      </button>
                    </form>
                  </div>
                </div>
                <div className="col-lg-7">
                  <div className="form-container mb-4">
                    <h3 className="heading-text mb-3">Notices from platform admins</h3>
                    {adminNotifications.length === 0 ? <p className="secondary-text mb-0">No platform notices for your village.</p> : (
                      <div className="d-flex flex-column gap-3">
                        {adminNotifications.map((notification) => (
                          <article className="table-row border rounded p-3" key={notification.id}>
                            <h5 className="card-title mb-1">{notification.title}</h5>
                            <p className="card-description mb-1">{notification.message}</p>
                            {notification.createdAt && <small className="secondary-text">{new Date(notification.createdAt).toLocaleString()}</small>}
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="form-container">
                    <h3 className="heading-text mb-3">Notices sent by you</h3>
                    {sentNotifications.length === 0 ? <p className="secondary-text mb-0">You have not sent a village notice yet.</p> : (
                      <div className="d-flex flex-column gap-3">
                        {sentNotifications.map((notification) => (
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
              </div>
            )}

            {activeSection === 'Distribution records' && (
              <section>
                <h3 className="heading-text mb-3">Distribution records for {user.village}</h3>
                <DistributionDateGroups
                  groups={recordsByDate}
                  emptyMessage="No distribution records for your village yet."
                />
              </section>
            )}

            {activeSection === 'Collection slots' && (
              <div className="row g-4">
                <div className="col-lg-5">
                  <div className="form-container">
                    <h3 className="heading-text mb-3">Schedule a collection slot</h3>
                    {villageUsers.length === 0 ? <p className="secondary-text mb-0">No users are currently assigned to this village.</p> : (
                      <form onSubmit={handleSlotSubmit}>
                        <div className="mb-3">
                          <label className="form-label" htmlFor="slot-user">Village user</label>
                          <select id="slot-user" className="form-input" value={slotForm.userId} onChange={(event) => setSlotForm((current) => ({ ...current, userId: event.target.value }))} required>
                            <option value="">Select a user</option>
                            {villageUsers.map((item) => <option key={item.id} value={item.id}>{item.name} - {item.email}</option>)}
                          </select>
                        </div>
                        <div className="mb-3">
                          <label className="form-label" htmlFor="slot-date">Collection date</label>
                          <input id="slot-date" className="form-input" type="date" min={minimumSlotDate} value={slotForm.date} onChange={(event) => setSlotForm((current) => ({ ...current, date: event.target.value }))} required />
                        </div>
                        <div className="mb-4">
                          <label className="form-label" htmlFor="slot-time">Collection time</label>
                          <select id="slot-time" className="form-input" value={slotForm.time} onChange={(event) => setSlotForm((current) => ({ ...current, time: event.target.value }))}>
                            {timeOptions.map((time) => <option key={time}>{time}</option>)}
                          </select>
                        </div>
                        <button className="primary-button w-100" type="submit" disabled={submitting}>
                          {submitting ? 'Scheduling...' : 'Schedule for User'}
                        </button>
                      </form>
                    )}
                  </div>
                </div>
                <div className="col-lg-7">
                  <div className="form-container">
                    <h3 className="heading-text mb-3">Village collection slots</h3>
                    {villageSlots.length === 0 ? <p className="secondary-text mb-0">No collection slots scheduled for your village.</p> : (
                      <div className="table-responsive">
                        <table className="table align-middle mb-0">
                          <thead><tr className="table-header"><th className="p-3">User</th><th className="p-3">Date</th><th className="p-3">Time</th><th className="p-3">Status</th></tr></thead>
                          <tbody>{villageSlots.map((slot) => (
                            <tr className="table-row" key={slot.id}>
                              <td className="p-3">{slot.userName || '-'}</td>
                              <td className="p-3">{slot.date}</td>
                              <td className="p-3">{slot.time}</td>
                              <td className="p-3">{slot.status}</td>
                            </tr>
                          ))}</tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  )
}

export default VillageAdminHome
