import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import QueueTable from './components/QueueTable'
import AddCustomerModal from './components/AddCustomerModal'
import { PlusIcon, ArrowRightIcon } from '@heroicons/react/24/outline'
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
    setSidebarOpen(false)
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

  const handleServeNext = async () => {
    if (!nextCustomer) return

    try {
      await CustomerRepository.updateStatus(nextCustomer.id, 'Being Served')
      fetchCustomers()
    } catch (error) {
      alert(error.message)
    }
  }

  const currentTime = new Date()
  const enrichedQueue = calculateQueuePositions(queueData, currentTime)
  const nextCustomer = enrichedQueue.find((customer) => customer.position === 1)
  const beingServedCustomer = enrichedQueue.find(
    (customer) => customer.status === 'Being Served'
  )

  const totalCustomers = queueData.length
  const inQueue = enrichedQueue.filter((c) => c.status === 'Waiting').length

  // Filter for dashboard: only Waiting and Being Served
  const dashboardCustomers = queueData.filter(
    (c) => c.status === 'Waiting' || c.status === 'Being Served'
  )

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

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 mb-8">
                  {/* Total Customers Card */}
                  <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                    <dt className="truncate text-sm font-medium text-gray-500">
                      Total Customers
                    </dt>
                    <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">
                      {loading ? '...' : totalCustomers}
                    </dd>
                  </div>

                  {/* In Queue Card */}
                  <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                    <dt className="truncate text-sm font-medium text-gray-500">
                      In Queue
                    </dt>
                    <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">
                      {loading ? '...' : inQueue}
                    </dd>
                  </div>

                  {/* Quick Actions Card */}
                  <div className="overflow-hidden rounded-lg bg-white shadow sm:p-6 lg:col-span-1">
                    <h3 className="text-sm font-medium text-gray-500 mb-3">
                      Next in Queue
                    </h3>

                    {loading ? (
                        <p className="text-sm text-gray-500">Loading...</p>
                    ) : beingServedCustomer ? (
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center gap-3">
                            <div className="flex-shrink-0">
                              <div className="h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center">
              <span className="text-sm font-semibold text-yellow-700">
                {beingServedCustomer.customer_name.charAt(0)}
              </span>
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-gray-500">Currently Serving</p>
                              <p className="text-sm font-semibold text-gray-900 truncate">
                                {beingServedCustomer.customer_name}
                              </p>
                            </div>
                          </div>
                          <button
                              onClick={async () => {
                                try {
                                  await CustomerRepository.updateStatus(beingServedCustomer.id, 'Completed')
                                  fetchCustomers()
                                } catch (error) {
                                  alert(error.message)
                                }
                              }}
                              className="w-full flex items-center justify-center gap-2 rounded-md bg-green-600 px-3 py-2 text-sm font-semibold text-white shadow-sm
  hover:bg-green-500"
                          >
                            Complete
                          </button>
                        </div>
                    ) : nextCustomer ? (
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center gap-3">
                            <div className="flex-shrink-0">
                              <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
              <span className="text-sm font-semibold text-indigo-700">
                {nextCustomer.customer_name.charAt(0)}
              </span>
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-gray-900 truncate">
                                {nextCustomer.customer_name}
                              </p>
                              <p className="text-xs text-gray-600 truncate">
                                {nextCustomer.service_required}
                              </p>
                            </div>
                          </div>
                          <button
                              onClick={handleServeNext}
                              className="w-full flex items-center justify-center gap-2 rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm
  hover:bg-indigo-500"
                          >
                            Serve Next
                            <ArrowRightIcon className="h-4 w-4" />
                          </button>
                        </div>
                    ) : (
                        <div className="text-center py-4">
                          <p className="text-sm text-gray-500">No customers waiting</p>
                        </div>
                    )}
                  </div>
                </div>

                {loading ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500">Loading customers...</p>
                  </div>
                ) : (
                  <QueueTable
                    customers={dashboardCustomers}
                    isModalOpen={isModalOpen}
                    setIsModalOpen={setIsModalOpen}
                    onRefresh={fetchCustomers}
                    showFilters={false}
                    limit={5}
                    onSeeMore={() => handleNavigate('Queue')}
                  />
                )}
              </>
            )}

            {activeView === 'Queue' && (
              <>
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
                    showFilters={true}
                    activeView={activeView}
                  />
                )}
              </>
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
