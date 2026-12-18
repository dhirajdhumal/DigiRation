import React from 'react'
import {BrowserRouter, Routes, Route} from 'react-router-dom'
import Navbar from './component/Navbar'
import UserHome from './pages/user/UserHome'
import AdminHome from './pages/admin/AdminHome'
import VillageAdminHome from './pages/villageAdmin/VillageAdminHome'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ManageVillageAdmins from './pages/admin/ManageVillageAdmins'
import Notifications from './pages/admin/Notifications'
import UserComplaints from './pages/admin/UserComplaints'

const App = () => {
  return (
    <>
    <div className="main-background" style={{ minHeight: "100vh" }}>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path='/user-home' element={<UserHome />} />
            <Route path='/admin-home' element={<AdminHome />} />
            <Route path='/village-admin-home' element={<VillageAdminHome />} />
            <Route path='/admin/manage-admins' element={<ManageVillageAdmins />} />
            <Route path='/admin/notifications' element={<Notifications />} />
            <Route path='/admin/user-complaints' element={<UserComplaints />} />
            <Route path='/' element={<Login />} /> 
            <Route path='/register' element={<Register />} />
          </Routes>
        </BrowserRouter>
    </div>
    </>
  )
}

export default App
