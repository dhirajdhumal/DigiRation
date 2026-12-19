import React from 'react'
import {BrowserRouter, Routes, Route} from 'react-router-dom'
import Navbar from './component/Navbar'
import UserHome from './pages/user/UserHome'
import AdminHome from './pages/admin/AdminHome'
import VillageAdminHome from './pages/villageAdmin/VillageAdminHome'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import AdminRoutes from './pages/admin/AdminRoutes'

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
            <Route path='/admin/*' element={<AdminRoutes />} />
            <Route path='/' element={<Login />} /> 
            <Route path='/register' element={<Register />} />
          </Routes>
        </BrowserRouter>
    </div>
    </>
  )
}

export default App
