import { Navigate, Outlet } from 'react-router-dom'

const PrivateRoute = ({ allowedRoles = [] }) => {
  const userRole = localStorage.getItem('userRole') || 'guest'

//   if (!allowedRoles.includes(userRole)) {
//     return <Navigate to="" replace />
//   }

  return <Outlet />
}

export default PrivateRoute
