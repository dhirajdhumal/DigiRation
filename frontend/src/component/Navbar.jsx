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
        <div style={{display: "flex", gap: "50px"}}>
            {user && user.role === "user" && <Link to={'/user-home'}>User</Link>}
            {user && user.role === "admin" && <Link to={'/admin-home'}>Admin</Link>}
            {user && user.role === "village-admin" && <Link to={'/village-admin-home'}>Village Admin</Link>}
            {user ? (
                <Link to={'/'} onClick={logout}>Logout</Link>
            ) : (
                <Link to={'/'}>Login</Link>
            )}
        </div>
    </>
  )
}

export default Navbar
