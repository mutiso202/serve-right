import { createBrowserRouter } from 'react-router'
import NotFound from '../pages/NotFound'
import App from '../App'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
  },
  {
    path: '/notfound',
    element: <NotFound />,
  },
])

export default router
