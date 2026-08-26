import { createBrowserRouter } from 'react-router'
import NotFound from '../pages/NotFound'
import App from '../App'
import Dashboard from '../components/Dashboard'
import QueueTable from '../components/QueueTable'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
  },
  {
    path: '/notfound',
    element: <NotFound />,
  },
  {
    path: '/dashboard',
    element: <Dashboard />,
  }
])

export default router
