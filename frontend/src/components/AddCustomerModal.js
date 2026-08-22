'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from '@headlessui/react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import Toast from './Toast'

export default function AddCustomerModal({ isOpen, onClose, onSubmit }) {
  // Form state
  const [formData, setFormData] = useState({
    customerName: '',
    serviceRequired: '',
    originalPriority: 'Normal',
    arrivalTime: new Date().toISOString().slice(0, 16),
  })

  // Error state
  const [error, setError] = useState(null)

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    // Clear error when user starts typing
    if (error) setError(null)
  }

  // Validate form
  const validateForm = () => {
    // Check customer name
    if (!formData.customerName.trim()) {
      setError('Customer name is required')
      return false
    }

    if (formData.customerName.trim().length < 2) {
      setError('Customer name must be at least 2 characters')
      return false
    }

    // Check service required
    if (!formData.serviceRequired.trim()) {
      setError('Service required is required')
      return false
    }

    // Check arrival time is not in the future
    const arrivalDate = new Date(formData.arrivalTime)
    const now = new Date()
    if (arrivalDate > now) {
      setError('Arrival time cannot be in the future')
      return false
    }

    // Check arrival time is not too far in the past (e.g., more than 24 hours)
    const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)
    if (arrivalDate < dayAgo) {
      setError('Arrival time cannot be more than 24 hours in the past')
      return false
    }

    return true
  }

  // Handle form submit
  const handleSubmit = (e) => {
    e.preventDefault()

    // Validate form
    if (!validateForm()) {
      return
    }

    // Create new customer object
    const newCustomer = {
      customerName: formData.customerName.trim(),
      serviceRequired: formData.serviceRequired.trim(),
      arrivalTime: formData.arrivalTime + ':00', // Add seconds
      originalPriority: formData.originalPriority,
      status: 'Waiting',
    }

    // Call parent's submit handler
    onSubmit(newCustomer)

    // Reset form
    setFormData({
      customerName: '',
      serviceRequired: '',
      originalPriority: 'Normal',
      arrivalTime: new Date().toISOString().slice(0, 16),
    })

    // Clear any errors
    setError(null)
  }

  // Handle close
  const handleClose = () => {
    setError(null)
    onClose()
  }

  return (
    <Dialog open={isOpen} onClose={handleClose} className="relative z-50">
      <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />

      <div className="fixed inset-0 z-10 overflow-y-auto">
        <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
          <DialogPanel
            className="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl
    transition-all sm:my-8 sm:w-full sm:max-w-lg sm:p-6"
          >
            <div className="absolute right-0 top-0 pr-4 pt-4">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-md bg-white text-gray-400 hover:text-gray-500"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            <div className="sm:flex sm:items-start">
              <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                <DialogTitle className="text-base font-semibold leading-6 text-gray-900">
                  Add New Customer
                </DialogTitle>

                {/* Error display */}
                {error && (
                  <div className="mt-4 rounded-md bg-red-50 border border-red-200 p-3">
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  {/* Customer Name */}
                  <div>
                    <label
                      htmlFor="customerName"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      name="customerName"
                      id="customerName"
                      required
                      value={formData.customerName}
                      onChange={handleInputChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500
    focus:ring-indigo-500 sm:text-sm px-3 py-2 border"
                    />
                  </div>

                  {/* Service Required */}
                  <div>
                    <label
                      htmlFor="serviceRequired"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Service Required *
                    </label>
                    <input
                      type="text"
                      name="serviceRequired"
                      id="serviceRequired"
                      required
                      value={formData.serviceRequired}
                      onChange={handleInputChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500
    focus:ring-indigo-500 sm:text-sm px-3 py-2 border"
                    />
                  </div>

                  {/* Original Priority */}
                  <div>
                    <label
                      htmlFor="originalPriority"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Original Priority *
                    </label>
                    <select
                      name="originalPriority"
                      id="originalPriority"
                      required
                      value={formData.originalPriority}
                      onChange={handleInputChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500
    focus:ring-indigo-500 sm:text-sm px-3 py-2 border"
                    >
                      <option value="Normal">Normal</option>
                      <option value="Priority">Priority</option>
                      <option value="Emergency">Emergency</option>
                    </select>
                  </div>

                  {/* Arrival Time */}
                  <div>
                    <label
                      htmlFor="arrivalTime"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Arrival Time *
                    </label>
                    <input
                      type="datetime-local"
                      name="arrivalTime"
                      id="arrivalTime"
                      required
                      value={formData.arrivalTime}
                      onChange={handleInputChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500
    focus:ring-indigo-500 sm:text-sm px-3 py-2 border"
                    />
                  </div>

                  {/* Buttons */}
                  <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse gap-3">
                    <button
                      type="submit"
                      className="inline-flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold
    text-white shadow-sm hover:bg-indigo-500 sm:w-auto"
                    >
                      Add Customer
                    </button>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold
    text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  )
}
