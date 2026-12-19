import { Route, Routes } from 'react-router-dom'
import UserHome from './UserHome'
import AllocatedRation from './AllocatedRation'
import CollectionSlot from './CollectionSlot'
import FileComplaint from './FileComplaint'
import UserNotifications from './UserNotifications'

const UserRoutes = () => {
  return (
    <Routes>
      <Route index element={<UserHome />} />
      <Route path='allocated-ration' element={<AllocatedRation />} />
      <Route path='collection-slot' element={<CollectionSlot />} />
      <Route path='file-complaint' element={<FileComplaint />} />
      <Route path='notifications' element={<UserNotifications />} />
    </Routes>
  )
}

export default UserRoutes
