import { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../../context/auth-context/AuthContextProvider'

const UserHome = () => {
  const { user } = useContext(AuthContext)
  const navigate = useNavigate()

  const cards = [
    {
      title: 'Allocated Ration',
      description: 'View ration items allocated to your village.',
      path: '/user/allocated-ration',
    },
    {
      title: 'Collection Slot',
      description: 'Book or view a ration collection time.',
      path: '/user/collection-slot',
    },
    {
      title: 'File Complaint',
      description: 'Submit an issue and track its status.',
      path: '/user/file-complaint',
    },
    {
      title: 'Notifications',
      description: 'Read notices for you and your village.',
      path: '/user/notifications',
    },
  ]

  return (
    <main className="main-background px-3 py-4" style={{ minHeight: '100vh' }}>
      <div className="container-xl">
        <div className="mb-4">
          <p className="secondary-text mb-1">User dashboard</p>
          <h2 className="heading-text mb-1">Welcome, {user?.name || 'User'}</h2>
          <p className="secondary-text mb-0">Village: {user?.village || 'Not assigned'}</p>
        </div>

        <div className="row g-3">
          {cards.map((card) => (
            <div className="col-md-6 col-xl-3" key={card.path}>
              <article className="dashboard-card h-100 d-flex flex-column">
                <h4 className="card-title mb-2">{card.title}</h4>
                <p className="card-description flex-grow-1">{card.description}</p>
                <button className="primary-button align-self-start" type="button" onClick={() => navigate(card.path)}>
                  Open
                </button>
              </article>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}

export default UserHome
