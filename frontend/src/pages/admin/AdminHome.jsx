import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../context/auth-context/AuthContextProvider'
import { useNavigate } from 'react-router-dom'

const API_BASE = 'https://digiration-api.onrender.com'
const REFRESH_INTERVAL = 10000

const AdminHome = () => {
  const { user } = useContext(AuthContext)
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    stock: 0,
    villageAdmins: 0,
    distributions: 0,
    complaints: 0,
  })
  const [loadingStats, setLoadingStats] = useState(true)

  useEffect(() => {
    if (!user || user.role !== 'admin') return

    const loadStats = async () => {
      try {
        const [stockResponse, usersResponse, recordsResponse, complaintsResponse] = await Promise.all([
          fetch(`${API_BASE}/stock`, { cache: 'no-store' }),
          fetch(`${API_BASE}/users`, { cache: 'no-store' }),
          fetch(`${API_BASE}/distributionRecords`, { cache: 'no-store' }),
          fetch(`${API_BASE}/complaints`, { cache: 'no-store' }),
        ])

        const failedResponse = [stockResponse, usersResponse, recordsResponse, complaintsResponse]
          .find((response) => !response.ok)
        if (failedResponse) {
          throw new Error(`Failed to load dashboard statistics (${failedResponse.status})`)
        }

        const [stock, users, distributions, complaints] = await Promise.all([
          stockResponse.json(),
          usersResponse.json(),
          recordsResponse.json(),
          complaintsResponse.json(),
        ])

        setStats({
          stock: stock.length,
          villageAdmins: users.filter((item) => item.role === 'village-admin').length,
          distributions: distributions.length,
          complaints: complaints.filter((item) => (item.status || 'open') === 'open').length,
        })
      } catch (error) {
        console.error('Failed to load admin dashboard statistics:', error)
      } finally {
        setLoadingStats(false)
      }
    }

    loadStats()
    const intervalId = window.setInterval(loadStats, REFRESH_INTERVAL)

    return () => window.clearInterval(intervalId)
  }, [user])

  const stockActions = [
    {
      title: 'Create & Update Stock',
      description: 'Add, update, or remove ration inventory.',
      action: 'Manage',
      path: '/admin/create-update-stock',
    },
    {
      title: 'Distribute Stock',
      description: 'Allocate stock to village administrators.',
      action: 'Distribute',
      path: '/admin/distribute-stock',
    },
    {
      title: 'Distribution Records',
      description: 'Review village-wise distribution history.',
      action: 'View records',
      path: '/admin/distribution-records',
    },
  ]

  const userActions = [
    {
      title: 'Manage Village Admins',
      description: 'Add, edit, or remove village administrators.',
      action: 'Manage',
      path: '/admin/manage-admins',
    },
    {
      title: 'User Complaints',
      description: 'Review and resolve user-reported issues.',
      action: 'View complaints',
      path: '/admin/user-complaints',
    },
    {
      title: 'Send Notifications',
      description: 'Create notices for users and village admins.',
      action: 'Send notice',
      path: '/admin/notifications',
    },
  ]

  if (!user || user.role !== 'admin') {
    return (
      <div className="main-background d-flex align-items-center justify-content-center px-3" style={{ minHeight: '100vh' }}>
        <div className="form-container text-center">
          <h3 className="heading-text">Access Denied</h3>
          <p className="secondary-text mb-0">Sign in with an administrator account to continue.</p>
        </div>
      </div>
    )
  }

  const renderActionGrid = (actions) => (
    <div className="row g-3">
      {actions.map((item) => (
        <div className="col-md-6 col-xl-4" key={item.path}>
          <article className="dashboard-card h-100 d-flex flex-column">
            <h4 className="card-title mb-2">{item.title}</h4>
            <p className="card-description flex-grow-1">{item.description}</p>
            <button className="primary-button align-self-start" type="button" onClick={() => navigate(item.path)}>
              {item.action}
            </button>
          </article>
        </div>
      ))}
    </div>
  )

  return (
    <main className="main-background px-3 py-4" style={{ minHeight: '100vh' }}>
      <div className="container-xl">
        <div className="mb-4">
          <p className="secondary-text mb-1">Administration dashboard</p>
          <h2 className="heading-text mb-0">Welcome, {user.name || 'Admin'}</h2>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-6 col-lg-3">
            <div className="form-container text-center h-100 py-3">
              <strong className="heading-text fs-3 d-block">{loadingStats ? '-' : stats.stock}</strong>
              <span className="secondary-text">Stock items</span>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="form-container text-center h-100 py-3">
              <strong className="heading-text fs-3 d-block">{loadingStats ? '-' : stats.villageAdmins}</strong>
              <span className="secondary-text">Village admins</span>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="form-container text-center h-100 py-3">
              <strong className="heading-text fs-3 d-block">{loadingStats ? '-' : stats.distributions}</strong>
              <span className="secondary-text">Distributions</span>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="form-container text-center h-100 py-3">
              <strong className="heading-text fs-3 d-block">{loadingStats ? '-' : stats.complaints}</strong>
              <span className="secondary-text">Open complaints (updates every 10 seconds)</span>
            </div>
          </div>
        </div>

        <section className="mb-4">
          <h3 className="heading-text mb-3">Stock Management</h3>
          {renderActionGrid(stockActions)}
        </section>

        <section>
          <h3 className="heading-text mb-3">User Management</h3>
          {renderActionGrid(userActions)}
        </section>
      </div>
    </main>
  )
}

export default AdminHome