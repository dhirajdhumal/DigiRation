import React, { useContext } from 'react'
import { AuthContext } from '../../context/auth-context/AuthContextProvider';
import { useNavigate } from 'react-router-dom';

const AdminHome = () => {
  const {user} = useContext(AuthContext);
  const navigate = useNavigate();
  return (
    <>
      {user && user.role === "admin" ? (
        <>
          <div className="d-flex flex-column align-items-center justify-content-center"  style={{ minHeight: "100vh" }}>
            <h3 className='heading-text'>User Management</h3>
          <div className="d-flex justify-content-center align-items-center gap-3">
            <div className="dashboard-card text-center" style={{ width: "20rem" }}>
              <h4 className="card-title">Manage Roles</h4>
              <p className='card-description'>Manage user roles and permissions</p>
              <button className="primary-button" onClick={()=> navigate('/admin/manage-admins')}>Manage</button>
            </div>

            <div className="dashboard-card text-center" style={{ width: "20rem" }}>
              <h4 className="card-title">User Complaints</h4>
              <p className='card-description'>View and manage user complaints</p>
              <button className="primary-button" onClick={()=> navigate('/admin/user-complaints')}>View</button>
            </div>

            <div className="dashboard-card text-center" style={{ width: "20rem" }}>
              <h4 className="card-title">Send Notifications</h4>
              <p className='card-description '>Send notifications to users</p>
              <button className="primary-button" onClick={()=> navigate('/admin/notifications')}>Send</button>
            </div>
          </div>
          </div>
        </>
      ) : (
        <div>Access Denied</div>
      )}
    </>
  )}
export default AdminHome
    