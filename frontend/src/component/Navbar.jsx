import React, { useContext, useState } from 'react'
import { Link } from 'react-router-dom'
import { AuthContext } from '../context/auth-context/AuthContextProvider';

const Navbar = () => {
    const {user, setUser} = useContext(AuthContext);  

    const logout = () => {
    localStorage.removeItem("loggedInUser");
    setUser(null);
  };

  return (
    <>
        <div className='navbar-background p-2 d-flex align-items-center justify-content-end gap-3'>
            {user && user.role === "user" && <Link className='navbar-link' to={'/user-home'}>User</Link>}
            {user && user.role === "admin" && <Link className='navbar-link' to={'/admin-home'}>Admin</Link>}
            {user && user.role === "village-admin" && <Link className='navbar-link' to={'/village-admin-home'}>Village Admin</Link>}
            {user ? (
                <Link className='navbar-button' to={'/'} onClick={logout}>Logout</Link>
            ) : (
                <Link className='navbar-link navbar-button' to={'/'}>Login</Link>
            )}
        </div>
    </>
  )
}

export default Navbar
