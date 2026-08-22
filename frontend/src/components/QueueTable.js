'use client'

import { useState } from 'react'
import AddCustomerModal from './AddCustomerModal'
import Toast from './Toast'

// Helper function: Calculate waiting time in minutes
function calculateWaitingMinutes(arrivalTime, currentTime = new Date()) {
  const arrival = new Date(arrivalTime)
  const diffMs = currentTime - arrival
  return Math.floor(diffMs / 60000) // Convert milliseconds to minutes
}

// Helper function: Format waiting time for display
function formatWaitingTime(minutes) {
  if (minutes < 60) {
    return `${minutes} min`
  }
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours} hr ${mins} min` : `${hours} hr`
}

// Helper function: Calculate effective priority based on waiting time
function calculateEffectivePriority(originalPriority, waitingMinutes) {
  // Rule: Original priority escalates based on waiting time

  if (originalPriority === 'Emergency') {
    return 'Emergency' // Always Emergency
  }

  if (originalPriority === 'Priority') {
    // Priority escalates to Emergency after 45 minutes
    return waitingMinutes >= 45 ? 'Emergency' : 'Priority'
  }

  if (originalPriority === 'Normal') {
    // Normal escalates to Priority after 60 min, Emergency after 90 min
    if (waitingMinutes >= 90) return 'Emergency'
    if (waitingMinutes >= 60) return 'Priority'
    return 'Normal'
  }

  return originalPriority // Fallback
}

// Helper function: Calculate queue positions automatically
function calculateQueuePositions(customers, currentTime) {
  // First, enrich all customers with calculated values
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

    return {
      ...customer,
      waitingMinutes,
      effectivePriority,
      waitingTime,
    }
  })

  // Filter only "Waiting" customers
  const waitingCustomers = enrichedCustomers.filter(
    (c) => c.status === 'Waiting'
  )

  // Sort by queue rules
  const sortedQueue = waitingCustomers.sort((a, b) => {
    // Priority order mapping
    const priorityOrder = { Emergency: 3, Priority: 2, Normal: 1 }

    // Rule 1: Sort by effective priority (higher priority first)
    const priorityDiff =
      priorityOrder[b.effectivePriority] - priorityOrder[a.effectivePriority]
    if (priorityDiff !== 0) return priorityDiff

    // Rule 2: Sort by arrival time (earlier first)
    const arrivalDiff =
      new Date(a.arrivalTime).getTime() - new Date(b.arrivalTime).getTime()
    if (arrivalDiff !== 0) return arrivalDiff

    // Rule 3: Sort by ID (record creation order)
    return a.id - b.id
  })

  // Assign queue positions
  const queueWithPositions = sortedQueue.map((customer, index) => ({
    ...customer,
    position: index + 1,
  }))

  // Include non-waiting customers without positions
  const nonWaitingCustomers = enrichedCustomers
    .filter((c) => c.status !== 'Waiting')
    .map((c) => ({ ...c, position: null }))

  return [...queueWithPositions, ...nonWaitingCustomers]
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

export default function QueueTable() {
  // Set a fixed current time for testing (11:15 AM as per assessment)
  const currentTime = new Date('2026-08-19T11:15:00')

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Toast notification state
  const [toast, setToast] = useState(null)

  // Handle adding new customer
  const handleAddCustomer = (newCustomer) => {
    const customerWithId = {
      ...newCustomer,
      id: queueData.length + 1,
    }

    // TODO: Add to queueData via API (Task #13)
    console.log('New customer:', customerWithId)

    // Show success toast
    setToast({
      message: `${newCustomer.customerName} has been added to the queue`,
      type: 'success',
    })

    setIsModalOpen(false)
  }

  // Calculate queue positions automatically
  const enrichedData = calculateQueuePositions(queueData, currentTime)

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      {/* Toast notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <div className="flex items-center gap-3">
            <h1 className="text-base font-semibold text-gray-900">
              Waiting Queue
            </h1>
            <span
              className="inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-sm font-medium text-gray-600 ring-1
    ring-inset ring-gray-500/10"
            >
              {enrichedData.filter((c) => c.status === 'Waiting').length}{' '}
              customers
            </span>
          </div>
          <p className="mt-2 text-sm text-gray-700">
            A list of all customers in the waiting queue
          </p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="block rounded-md bg-indigo-600 px-3 py-2 text-center text-sm font-semibold text-white shadow-xs
    hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            + Add Customer
          </button>
        </div>
      </div>
      <div className="mt-8 flow-root">
        <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
            <table className="relative min-w-full divide-y divide-gray-300">
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="py-3.5 pr-3 pl-4 text-left text-sm font-semibold text-gray-900 sm:pl-0"
                  >
                    POSITION
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                  >
                    CUSTOMER NAME
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                  >
                    SERVICE REQUIRED
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                  >
                    ARRIVAL TIME
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                  >
                    WAITING TIME
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                  >
                    ORIGINAL PRIORITY
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                  >
                    EFFECTIVE PRIORITY
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                  >
                    STATUS
                  </th>
                  <th scope="col" className="py-3.5 pr-4 pl-3 sm:pr-0">
                    <span className="sr-only">ACTIONS</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {enrichedData.map((item) => (
                  <tr
                    key={item.id}
                    className={item.position === 1 ? 'bg-green-50/30' : ''}
                  >
                    <td className="py-4 pr-3 pl-4 text-sm font-medium whitespace-nowrap text-gray-900 sm:pl-0">
                      <div className="flex items-center gap-2">
                        <span>{item.position || '-'}</span>
                        {item.position === 1 && (
                          <span
                            className="inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium
    text-green-700 ring-1 ring-inset ring-green-600/20"
                          >
                            Next
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-4 text-sm whitespace-nowrap text-gray-500">
                      {item.customerName}
                    </td>
                    <td className="px-3 py-4 text-sm whitespace-nowrap text-gray-500">
                      {item.serviceRequired}
                    </td>
                    <td className="px-3 py-4 text-sm whitespace-nowrap text-gray-500">
                      {new Date(item.arrivalTime).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="px-3 py-4 text-sm whitespace-nowrap text-gray-500">
                      {item.waitingTime}
                    </td>
                    <td className="px-3 py-4 text-sm whitespace-nowrap text-gray-500">
                      <span
                        className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
                          item.originalPriority === 'Emergency'
                            ? 'bg-red-100 text-red-800'
                            : item.originalPriority === 'Priority'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {item.originalPriority}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-sm whitespace-nowrap text-gray-500">
                      <span
                        className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
                          item.effectivePriority === 'Emergency'
                            ? 'bg-red-100 text-red-800'
                            : item.effectivePriority === 'Priority'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {item.effectivePriority}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-sm whitespace-nowrap text-gray-500">
                      <span className="inline-flex rounded-full bg-blue-100 px-2 text-xs font-semibold leading-5 text-blue-800">
                        {item.status}
                      </span>
                    </td>
                    <td className="py-4 pr-4 pl-3 text-right text-sm font-medium whitespace-nowrap sm:pr-0">
                      {item.status === 'Waiting' && (
                        <div className="flex justify-end gap-2">
                          <button
                            className="rounded-md bg-green-600 px-3 py-1.5 text-sm font-semibold text-white shadow-xs
    hover:bg-green-500"
                          >
                            Serve
                          </button>
                          <button
                            className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-semibold text-white shadow-xs
    hover:bg-red-500"
                          >
                            Cancel
                          </button>
                        </div>
                      )}

                      {item.status === 'Being Served' && (
                        <div className="flex justify-end gap-2">
                          <button
                            className="rounded-md bg-green-600 px-3 py-1.5 text-sm font-semibold text-white shadow-xs
    hover:bg-green-500"
                          >
                            Complete
                          </button>
                          <button
                            className="rounded-md bg-yellow-600 px-3 py-1.5 text-sm font-semibold text-white shadow-xs
    hover:bg-yellow-500"
                          >
                            Return to Queue
                          </button>
                        </div>
                      )}

                      {(item.status === 'Completed' ||
                        item.status === 'Cancelled') && (
                        <span className="text-gray-400 text-sm italic">
                          No actions
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <AddCustomerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddCustomer}
      />
    </div>
  )
}
