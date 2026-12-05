import React, { useContext } from 'react'
import { AuthContext } from '../../context/auth-context/AuthContextProvider';

const AdminHome = () => {
  const {user} = useContext(AuthContext);
  return (
    <>
      {!user || user.role !== "admin" ? (
        <div>Access Denied</div>
      ) : (
        <div>
          Welcome Admin
        </div>
      )}
    </>
  )
}
export default AdminHome
