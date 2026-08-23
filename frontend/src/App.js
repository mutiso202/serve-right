'use client'
import './App.css'

import { useState } from 'react'
import { HomeIcon, PlusIcon } from '@heroicons/react/24/outline'
import Sidebar from './components/Sidebar'
import QueueTable from './components/QueueTable'
import AddCustomerModal from './components/AddCustomerModal'

{
  /* Queue data */
}
const queueData = [
  {
    id: 1,
    customerName: 'Peter',
    serviceRequired: 'Consultation',
    arrivalTime: '2026-08-19T09:45:00',
    originalPriority: 'Normal',
    status: 'Waiting',
  },
  {
    id: 2,
    customerName: 'Mary',
    serviceRequired: 'Emergency Care',
    arrivalTime: '2026-08-19T11:01:00',
    originalPriority: 'Emergency',
    status: 'Waiting',
  },
  {
    id: 3,
    customerName: 'John',
    serviceRequired: 'Check-up',
    arrivalTime: '2026-08-19T11:04:00',
    originalPriority: 'Emergency',
    status: 'Waiting',
  },
  {
    id: 4,
    customerName: 'Susan',
    serviceRequired: 'Follow-up',
    arrivalTime: '2026-08-19T10:25:00',
    originalPriority: 'Priority',
    status: 'Waiting',
  },
  {
    id: 5,
    customerName: 'Daniel',
    serviceRequired: 'Routine',
    arrivalTime: '2026-08-19T10:50:00',
    originalPriority: 'Normal',
    status: 'Waiting',
  },
  {
    id: 6,
    customerName: 'Alice Brown',
    serviceRequired: 'Treatment',
    arrivalTime: '2026-08-19T10:00:00',
    originalPriority: 'Priority',
    status: 'Being Served',
  },
  {
    id: 7,
    customerName: 'Bob Wilson',
    serviceRequired: 'Check-up',
    arrivalTime: '2026-08-19T09:30:00',
    originalPriority: 'Normal',
    status: 'Completed',
  },
]

{
  /* Helper: Calculate waiting time in minutes */
}
function calculateWaitingMinutes(arrivalTime, currentTime = new Date()) {
  const arrival = new Date(arrivalTime)
  const diffMs = currentTime - arrival
  return Math.floor(diffMs / 60000)
}

{
  /* Helper: Format waiting time for display */
}
function formatWaitingTime(minutes) {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours} hr ${mins} min` : `${hours} hr`
}

{
  /* Helper: Calculate effective priority */
}
function calculateEffectivePriority(originalPriority, waitingMinutes) {
  if (originalPriority === 'Emergency') return 'Emergency'
  if (originalPriority === 'Priority') {
    return waitingMinutes >= 45 ? 'Emergency' : 'Priority'
  }
  if (originalPriority === 'Normal') {
    if (waitingMinutes >= 90) return 'Emergency'
    if (waitingMinutes >= 60) return 'Priority'
    return 'Normal'
  }
  return originalPriority
}

{
  /* Helper: Calculate queue positions */
}
function calculateQueuePositions(customers, currentTime) {
  const enrichedCustomers = customers.map((customer) => {
    const waitingMinutes = calculateWaitingMinutes(
      customer.arrivalTime,
      currentTime
    )
    const effectivePriority = calculateEffectivePriority(
      customer.originalPriority,
      waitingMinutes
    )
    const waitingTime = formatWaitingTime(waitingMinutes)
    return { ...customer, waitingMinutes, effectivePriority, waitingTime }
  })

  const waitingCustomers = enrichedCustomers.filter(
    (c) => c.status === 'Waiting'
  )

  const sortedQueue = waitingCustomers.sort((a, b) => {
    const priorityOrder = { Emergency: 3, Priority: 2, Normal: 1 }
    const priorityDiff =
      priorityOrder[b.effectivePriority] - priorityOrder[a.effectivePriority]
    if (priorityDiff !== 0) return priorityDiff

    const arrivalDiff =
      new Date(a.arrivalTime).getTime() - new Date(b.arrivalTime).getTime()
    if (arrivalDiff !== 0) return arrivalDiff

    return a.id - b.id
  })

  const queueWithPositions = sortedQueue.map((customer, index) => ({
    ...customer,
    position: index + 1,
  }))

  const nonWaitingCustomers = enrichedCustomers
    .filter((c) => c.status !== 'Waiting')
    .map((c) => ({ ...c, position: null }))

  return [...queueWithPositions, ...nonWaitingCustomers]
}

{
  /* Main app component */
}
export default function App() {
  const navigation = [
    { name: 'Dashboard', href: '/', icon: HomeIcon, current: true },
  ]
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)

  {
    /* Calculate queue positions */
  }
  const currentTime = new Date('2026-08-19T11:15:00')
  const enrichedQueue = calculateQueuePositions(queueData, currentTime)

  {
    /* Get next customer */
  }
  const nextCustomer = enrichedQueue.find((customer) => customer.position === 1)

  {
    /* Calculate stats */
  }
  const totalCustomers = queueData.length
  const inQueue = enrichedQueue.filter((c) => c.status === 'Waiting').length
  const avgWaitTime =
    inQueue > 0
      ? Math.round(
          enrichedQueue
            .filter((c) => c.status === 'Waiting')
            .reduce((sum, c) => sum + c.waitingMinutes, 0) / inQueue
        )
      : 0

  {
    /* Handle add customer */
  }
  const handleAddCustomer = (newCustomer) => {
    const customerWithId = {
      ...newCustomer,
      id: queueData.length + 1,
    }
    console.log('New customer:', customerWithId)
    setIsModalOpen(false)
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        navigation={navigation}
      />

      <div className="flex-1 overflow-y-auto lg:pl-72">
        <main className="p-6">
          {/* Welcome section */}
          <div>
            <h2 className="text-3xl font-bold text-gray-900">
              Welcome back, Rhodah
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Here's what's happening today
            </p>
          </div>

          {/* Stats cards */}
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Next customer card */}
            {nextCustomer ? (
              <div className="rounded-lg border-2 border-indigo-500 bg-indigo-50 p-6 shadow-lg">
                <h3 className="text-sm font-medium text-indigo-900">
                  Next Customer
                </h3>
                <p className="mt-2 text-3xl font-bold text-indigo-900">
                  {nextCustomer.customerName}
                </p>
                <p className="mt-1 text-sm text-indigo-700">
                  {nextCustomer.serviceRequired} • {nextCustomer.waitingTime}{' '}
                  wait
                </p>
                <button className="mt-4 w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500">
                  Call Customer
                </button>
              </div>
            ) : (
              <div className="rounded-lg border-2 border-gray-300 bg-gray-50 p-6 shadow-sm">
                <h3 className="text-sm font-medium text-gray-500">
                  Next Customer
                </h3>
                <p className="mt-2 text-lg text-gray-400">
                  No customers waiting
                </p>
              </div>
            )}

            {/* Total customers card */}
            <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="text-sm font-medium text-gray-500">
                Total Customers
              </h3>
              <p className="mt-2 text-4xl font-bold text-gray-900">
                {totalCustomers}
              </p>
            </div>

            {/* In queue card */}
            <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="text-sm font-medium text-gray-500">In Queue</h3>
              <p className="mt-2 text-4xl font-bold text-gray-900">{inQueue}</p>
            </div>

            {/* Average wait time card */}
            <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="text-sm font-medium text-gray-500">
                Avg Wait Time
              </h3>
              <p className="mt-2 text-4xl font-bold text-gray-900">
                {formatWaitingTime(avgWaitTime)}
              </p>
            </div>
          </div>

          {/* Queue table */}
          <div className="mt-8">
            <QueueTable
              isModalOpen={isModalOpen}
              setIsModalOpen={setIsModalOpen}
            />
          </div>
        </main>
      </div>

      {/* Floating action button */}
      <button
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-6 right-6 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg
  hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 lg:right-6"
      >
        <PlusIcon className="h-6 w-6" />
      </button>

      {/* Add customer modal */}
      <AddCustomerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddCustomer}
      />
    </div>
  )
}
