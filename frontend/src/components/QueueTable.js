'use client'

import { useState } from 'react'
import { XMarkIcon, ArrowUturnLeftIcon } from '@heroicons/react/24/outline'
import AddCustomerModal from './AddCustomerModal'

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
  if (minutes < 60) {
    return `${minutes} min`
  }
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours} hr ${mins} min` : `${hours} hr`
}

{
  /* Helper: Calculate effective priority */
}
function calculateEffectivePriority(originalPriority, waitingMinutes) {
  if (originalPriority === 'Emergency') {
    return 'Emergency'
  }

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

    return {
      ...customer,
      waitingMinutes,
      effectivePriority,
      waitingTime,
    }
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

export default function QueueTable({ isModalOpen, setIsModalOpen }) {
  const currentTime = new Date('2026-08-19T11:15:00')

  const handleAddCustomer = (newCustomer) => {
    const customerWithId = {
      ...newCustomer,
      id: queueData.length + 1,
    }

    console.log('New customer:', customerWithId)
    setIsModalOpen(false)
  }

  const enrichedData = calculateQueuePositions(queueData, currentTime)

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      {/* Table header with Add Customer button */}
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-base font-semibold text-gray-900">
            Waiting Queue
          </h1>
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
                      {/* Position only - no badge */}
                      <span>{item.position || '-'}</span>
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
                            title="Cancel"
                            className="rounded-md bg-red-600 p-1.5 text-white shadow-xs hover:bg-red-500"
                          >
                            <XMarkIcon className="h-5 w-5" />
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
                            title="Return to Queue"
                            className="rounded-md bg-yellow-600 p-1.5 text-white shadow-xs hover:bg-yellow-500"
                          >
                            <ArrowUturnLeftIcon className="h-5 w-5" />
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

      {/* Add Customer Modal */}
      <AddCustomerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddCustomer}
      />
    </div>
  )
}
