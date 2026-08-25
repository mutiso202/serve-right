'use client'

import { useState } from 'react'
import { XMarkIcon, ArrowUturnLeftIcon } from '@heroicons/react/24/outline'
import CustomerRepository from '../repositories/CustomerRepository'
import { calculateQueuePositions } from '../utils/queueUtils'

export default function QueueTable({
                                     customers,
                                     isModalOpen,
                                     setIsModalOpen,
                                     onRefresh,
                                     showFilters = false,
                                     activeView = 'Dashboard',
                                     limit = null,
                                     onSeeMore = null
                                   }) {
  const currentTime = new Date()
  const [searchQuery, setSearchQuery] = useState('')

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

  // Filter customers based on search only
  const filteredData = enrichedData.filter((customer) => {
    const searchMatch = searchQuery === '' ||
      customer.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.service_required.toLowerCase().includes(searchQuery.toLowerCase())
    return searchMatch
  })

  // Apply limit if specified (for dashboard)
  const displayedData = limit ? filteredData.slice(0, limit) : filteredData
  const hasMore = limit && filteredData.length > limit

  return (
    <div>
      {showFilters && (
        <>
          {/* Header Section */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Queue Management</h1>
            <p className="mt-1 text-sm text-gray-600">
              <span className="text-indigo-600 font-medium cursor-pointer hover:underline">Dashboard</span>
              <span className="mx-2 text-gray-400">/</span>
              <span className="text-gray-900">Queue</span>
            </p>
          </div>

          {/* Action Bar */}
          <div className="mb-6 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="rounded-md bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
            >
              Add Customer
            </button>

            <div className="flex-1 text-center">
              <p className="text-sm text-gray-700">
                Showing <span className="font-semibold">{filteredData.length}</span> / <span
                className="font-semibold">{enrichedData.length}</span> Customers
              </p>
            </div>

            <input
              type="text"
              placeholder="Search customer name"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-64 rounded-md border border-gray-300 px-4 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1
  focus:ring-indigo-500"
            />
          </div>
        </>
      )}

      {!showFilters && (
        <div className="mb-4 sm:flex sm:items-center">
          <div className="sm:flex-auto">
            <h2 className="text-lg font-semibold text-gray-900">
              Waiting Queue
            </h2>
            <p className="mt-1 text-sm text-gray-700">
              {limit ? `Top ${limit} customers in the queue` : 'A list of all customers in the waiting queue'}
            </p>
          </div>
          <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="block rounded-md bg-indigo-600 px-3 py-2 text-center text-sm font-semibold text-white shadow-xs hover:bg-indigo-500"
            >
              + Add Customer
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="flow-root">
        <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
              <table className="min-w-full divide-y divide-gray-300 bg-white">
                <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="py-3.5 pr-3 pl-4 text-left text-sm font-semibold text-gray-900 sm:pl-6">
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
                  <th scope="col" className="relative py-3.5 pr-4 pl-3 sm:pr-6">
                    <span className="sr-only">ACTIONS</span>
                  </th>
                </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                {displayedData.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="py-8 text-center text-sm text-gray-500">
                      No customers found
                    </td>
                  </tr>
                ) : (
                  displayedData.map((item) => (
                    <tr key={item.id} className={item.position === 1 ? 'bg-green-50' : ''}>
                      <td className="py-4 pr-3 pl-4 text-sm font-medium whitespace-nowrap text-gray-900 sm:pl-6">
                        <span>{item.position || '-'}</span>
                      </td>
                      <td className="px-3 py-4 text-sm whitespace-nowrap text-gray-700">
                        {item.customer_name}
                      </td>
                      <td className="px-3 py-4 text-sm whitespace-nowrap text-gray-700">
                        {item.service_required}
                      </td>
                      <td className="px-3 py-4 text-sm whitespace-nowrap text-gray-700">
                        {new Date(item.arrival_time).toLocaleTimeString('en-US', {
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-3 py-4 text-sm whitespace-nowrap text-gray-700">
                        {item.waitingTime}
                      </td>
                      <td className="px-3 py-4 text-sm whitespace-nowrap">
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
                      <td className="px-3 py-4 text-sm whitespace-nowrap">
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
                      <td className="px-3 py-4 text-sm whitespace-nowrap">
                          <span className="inline-flex rounded-full bg-blue-100 px-2 text-xs font-semibold leading-5 text-blue-800">
                            {item.status}
                          </span>
                      </td>
                      <td className="py-4 pr-4 pl-3 text-right text-sm font-medium whitespace-nowrap sm:pr-6">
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
                  ))
                )}
                </tbody>
              </table>

              {/* See More Button - Right after table closes */}
              {hasMore && onSeeMore && (
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                  <button
                    onClick={onSeeMore}
                    className="w-full text-center text-sm font-semibold text-indigo-600 hover:text-indigo-500 py-2"
                  >
                    See all {filteredData.length} customers →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}