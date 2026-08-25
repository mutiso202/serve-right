const API_URL = 'http://127.0.0.1:8000/api'

export const getAllCustomers = async () => {
  const response = await fetch(`${API_URL}/customers`)

  if (!response.ok) {
    throw new Error('Failed to fetch customers')
  }

  return response.json()
}

export const addCustomer = async (customerData) => {
  const response = await fetch(`${API_URL}/customers`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      customer_name: customerData.customerName,
      service_required: customerData.serviceRequired,
      arrival_time: customerData.arrivalTime,
      original_priority: customerData.originalPriority,
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to add customer')
  }

  return response.json()
}

export const updateCustomerStatus = async (customerId, status) => {
  const response = await fetch(`${API_URL}/customers/${customerId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Failed to update status')
  }

  return response.json()
}
