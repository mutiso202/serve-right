'use client'

import { XMarkIcon, ArrowUturnLeftIcon } from '@heroicons/react/24/outline'
import CustomerRepository from '../repositories/CustomerRepository'
import { calculateQueuePositions } from '../utils/queueUtils'

export default function QueueTable({ customers, isModalOpen, setIsModalOpen, onRefresh }) {
  const currentTime = new Date()

  const handleStatusUpdate = async (customerId, newStatus) => {
    try {
      await CustomerRepository.updateStatus(customerId, newStatus)
      if (onRefresh) {
        onRefresh()
      }
    } catch (error) {
      alert(error.message)
    }
  }

  const enrichedData = calculateQueuePositions(customers, currentTime)

  return (
    <div className="px-4 sm:px-6 lg:px-8">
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
            className="block rounded-md bg-indigo-600 px-3 py-2 text-center text-sm font-semibold text-white shadow-xs hover:bg-indigo-500
  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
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
                <th scope="col" className="py-3.5 pr-3 pl-4 text-left text-sm font-semibold text-gray-900 sm:pl-0">
                  POSITION
                </th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                  CUSTOMER NAME
                </th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                  SERVICE REQUIRED
                </th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                  ARRIVAL TIME
                </th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                  WAITING TIME
                </th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                  ORIGINAL PRIORITY
                </th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                  EFFECTIVE PRIORITY
                </th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                  STATUS
                </th>
                <th scope="col" className="py-3.5 pr-4 pl-3 sm:pr-0">
                  <span className="sr-only">ACTIONS</span>
                </th>
              </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
              {enrichedData.map((item) => (
                <tr key={item.id} className={item.position === 1 ? 'bg-green-50/30' : ''}>
                  <td className="py-4 pr-3 pl-4 text-sm font-medium whitespace-nowrap text-gray-900 sm:pl-0">
                    <span>{item.position || '-'}</span>
                  </td>
                  <td className="px-3 py-4 text-sm whitespace-nowrap text-gray-500">
                    {item.customer_name}
                  </td>
                  <td className="px-3 py-4 text-sm whitespace-nowrap text-gray-500">
                    {item.service_required}
                  </td>
                  <td className="px-3 py-4 text-sm whitespace-nowrap text-gray-500">
                    {new Date(item.arrival_time).toLocaleTimeString('en-US', {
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
                            item.original_priority === 'Emergency'
                              ? 'bg-red-100 text-red-800'
                              : item.original_priority === 'Priority'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {item.original_priority}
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
                          onClick={() => handleStatusUpdate(item.id, 'Being Served')}
                          className="rounded-md bg-green-600 px-3 py-1.5 text-sm font-semibold text-white shadow-xs hover:bg-green-500"
                        >
                          Serve
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(item.id, 'Cancelled')}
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
                          onClick={() => handleStatusUpdate(item.id, 'Completed')}
                          className="rounded-md bg-green-600 px-3 py-1.5 text-sm font-semibold text-white shadow-xs hover:bg-green-500"
                        >
                          Complete
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(item.id, 'Waiting')}
                          title="Return to Queue"
                          className="rounded-md bg-yellow-600 p-1.5 text-white shadow-xs hover:bg-yellow-500"
                        >
                          <ArrowUturnLeftIcon className="h-5 w-5" />
                        </button>
                      </div>
                    )}

                    {(item.status === 'Completed' || item.status === 'Cancelled') && (
                      <span className="text-gray-400 text-sm italic">No actions</span>
                    )}
                  </td>
                </tr>
              ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}