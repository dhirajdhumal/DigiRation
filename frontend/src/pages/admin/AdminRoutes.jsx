import React from 'react'
import { Route, Routes } from 'react-router-dom'
import AdminHome from './AdminHome'
import CreateUpdateStock from './stock-management/CreateUpdateStock'
import DistributeStock from './stock-management/DistributeStock'
import DistributionRecords from './stock-management/DistributionRecords'
import ManageVillageAdmins from './user-management/ManageVillageAdmins'
import Notifications from './user-management/Notifications'
import UserComplaints from './user-management/UserComplaints'

const AdminRoutes = () => {
  return (
    <Routes>
        <Route path='create-update-stock' element={<CreateUpdateStock />} />
        <Route path='distribute-stock' element={<DistributeStock />} />
        <Route path='distribution-records' element={<DistributionRecords />} />

        <Route path='manage-admins' element={<ManageVillageAdmins />} />
        <Route path='notifications' element={<Notifications />} />
        <Route path='user-complaints' element={<UserComplaints />} />
    </Routes>
  )
}

export default AdminRoutes
