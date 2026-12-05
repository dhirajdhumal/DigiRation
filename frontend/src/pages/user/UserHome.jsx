import React, { useContext } from 'react'
import { AuthContext } from '../../context/auth-context/AuthContextProvider'

const UserHome = () => {
  const {user} = useContext(AuthContext)
  return (
    <div>
        User - Welcome {user && user.name}
    </div>
  )
}

export default UserHome
