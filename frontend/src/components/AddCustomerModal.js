'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from '@headlessui/react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import CustomerRepository from '../repositories/CustomerRepository'

export default function AddCustomerModal({ isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    customerName: '',
    serviceRequired: '',
    originalPriority: 'Normal',
    arrivalTime: new Date().toISOString().slice(0, 16),
  })

  const [error, setError] = useState(null)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (error) setError(null)
  }

  const validateForm = () => {
    if (!formData.customerName.trim()) {
      setError('Customer name is required')
      return false
    }

    if (formData.customerName.trim().length < 2) {
      setError('Customer name must be at least 2 characters')
      return false
    }

    if (!formData.serviceRequired.trim()) {
      setError('Service required is required')
      return false
    }

    const arrivalDate = new Date(formData.arrivalTime)
    const now = new Date()
    if (arrivalDate > now) {
      setError('Arrival time cannot be in the future')
      return false
    }

    const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)
    if (arrivalDate < dayAgo) {
      setError('Arrival time cannot be more than 24 hours in the past')
      return false
    }

    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    try {
      await CustomerRepository.create({
        customerName: formData.customerName.trim(),
        serviceRequired: formData.serviceRequired.trim(),
        arrivalTime: formData.arrivalTime + ':00',
        originalPriority: formData.originalPriority,
      })

      setFormData({
        customerName: '',
        serviceRequired: '',
        originalPriority: 'Normal',
        arrivalTime: new Date().toISOString().slice(0, 16),
      })

      setError(null)
      onClose()

      if (onSubmit) {
        onSubmit()
      }
    } catch (err) {
      setError(err.message)
    }
  }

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
            className="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full
  sm:max-w-lg sm:p-6"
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

                {error && (
                  <div className="mt-4 rounded-md bg-red-50 border border-red-200 p-3">
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm
  px-3 py-2 border"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="serviceRequired"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Service Required *
                    </label>
                    <select
                      name="serviceRequired"
                      id="serviceRequired"
                      required
                      value={formData.serviceRequired}
                      onChange={handleInputChange}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm
  px-3 py-2 border"
                    >
                      <option value="">Select a service...</option>
                      <option value="Consultation">Consultation</option>
                      <option value="Check-up">Check-up</option>
                      <option value="Treatment">Treatment</option>
                      <option value="Emergency Care">Emergency Care</option>
                      <option value="Follow-up">Follow-up</option>
                      <option value="Routine">Routine</option>
                    </select>
                  </div>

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
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm
  px-3 py-2 border"
                    >
                      <option value="Normal">Normal</option>
                      <option value="Priority">Priority</option>
                      <option value="Emergency">Emergency</option>
                    </select>
                  </div>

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
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm
  px-3 py-2 border"
                    />
                  </div>

                  <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse gap-3">
                    <button
                      type="submit"
                      className="inline-flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm
  hover:bg-indigo-500 sm:w-auto"
                    >
                      Add Customer
                    </button>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm
  ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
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
