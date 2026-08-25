import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import QueueTable from './components/QueueTable'
import AddCustomerModal from './components/AddCustomerModal'
import { PlusIcon } from '@heroicons/react/24/outline'
import { HomeIcon, UsersIcon } from '@heroicons/react/24/outline'
import CustomerRepository from './repositories/CustomerRepository'
import { calculateQueuePositions } from './utils/queueUtils'

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [queueData, setQueueData] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeView, setActiveView] = useState('Dashboard')

  const navigation = [
    {
      id: 1,
      name: 'Dashboard',
      icon: HomeIcon,
      href: '#',
      current: activeView === 'Dashboard',
    },
    {
      id: 2,
      name: 'Queue',
      icon: UsersIcon,
      href: '#',
      current: activeView === 'Queue',
    },
  ]

  const handleNavigate = (viewName) => {
    setActiveView(viewName)
    setSidebarOpen(false) // Close mobile sidebar after navigation
  }

  useEffect(() => {
    fetchCustomers()
  }, [])

  const fetchCustomers = async () => {
    try {
      setLoading(true)
      const customers = await CustomerRepository.getAll()
      setQueueData(customers)
    } catch (error) {
      alert('Failed to load customers. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleAddCustomer = () => {
    fetchCustomers()
  }

  const currentTime = new Date()
  const enrichedQueue = calculateQueuePositions(queueData, currentTime)
  const nextCustomer = enrichedQueue.find((customer) => customer.position === 1)

  const totalCustomers = queueData.length
  const inQueue = enrichedQueue.filter((c) => c.status === 'Waiting').length
  const avgWaitTime =
    inQueue > 0
      ? Math.floor(
          enrichedQueue
            .filter((c) => c.status === 'Waiting')
            .reduce((sum, c) => sum + c.waitingMinutes, 0) / inQueue
        )
      : 0

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        navigation={navigation}
        onNavigate={handleNavigate}
      />

      <div className="lg:pl-72">
        <main className="py-10">
          <div className="px-4 sm:px-6 lg:px-8">
            {activeView === 'Dashboard' && (
              <>
                <div className="mb-8">
                  <h1 className="text-3xl font-bold text-gray-900">
                    Welcome back, Rhodah
                  </h1>
                  <p className="mt-2 text-sm text-gray-600">
                    Here's what's happening with the queue today
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
                  <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                    <dt className="truncate text-sm font-medium text-gray-500">
                      Total Customers
                    </dt>
                    <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">
                      {loading ? '...' : totalCustomers}
                    </dd>
                  </div>

                  <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                    <dt className="truncate text-sm font-medium text-gray-500">
                      In Queue
                    </dt>
                    <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">
                      {loading ? '...' : inQueue}
                    </dd>
                  </div>

                  <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                    <dt className="truncate text-sm font-medium text-gray-500">
                      Avg Wait Time
                    </dt>
                    <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">
                      {loading ? '...' : `${avgWaitTime} min`}
                    </dd>
                  </div>

                  <div className="overflow-hidden rounded-lg bg-indigo-600 px-4 py-5 shadow sm:p-6">
                    <dt className="truncate text-sm font-medium text-indigo-100">
                      Next to Serve
                    </dt>
                    <dd className="mt-1 text-2xl font-semibold tracking-tight text-white">
                      {loading ? (
                        '...'
                      ) : nextCustomer ? (
                        <>
                          {nextCustomer.customer_name}
                          <p className="mt-1 text-sm font-normal text-indigo-100">
                            {nextCustomer.service_required} •{' '}
                            {nextCustomer.waitingTime}
                          </p>
                        </>
                      ) : (
                        <span className="text-base">No customers waiting</span>
                      )}
                    </dd>
                  </div>
                </div>
              </>
            )}

            {activeView === 'Queue' && (
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">
                  Queue Management
                </h1>
                <p className="mt-2 text-sm text-gray-600">
                  Manage and monitor the customer waiting queue
                </p>
              </div>
            )}

            {loading ? (
              <div className="text-center py-12">
                <p className="text-gray-500">Loading customers...</p>
              </div>
            ) : (
              <QueueTable
                customers={queueData}
                isModalOpen={isModalOpen}
                setIsModalOpen={setIsModalOpen}
                onRefresh={fetchCustomers}
              />
            )}
          </div>
        </main>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="fixed bottom-6 right-6 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg
    hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <PlusIcon className="h-6 w-6" aria-hidden="true" />
        </button>

        <AddCustomerModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleAddCustomer}
        />
      </div>
    </div>
  )
}

export default App
