import {
  getAllCustomers,
  addCustomer,
  updateCustomerStatus,
} from '../services/api'

class CustomerRepository {
  async getAll() {
    try {
      const response = await getAllCustomers()
      return response.data
    } catch (error) {
      console.error('Failed to fetch customers:', error)
      throw error
    }
  }

  async create(customerData) {
    try {
      const response = await addCustomer(customerData)
      return response.data
    } catch (error) {
      console.error('Failed to create customer:', error)
      throw error
    }
  }

  async updateStatus(customerId, newStatus) {
    try {
      const response = await updateCustomerStatus(customerId, newStatus)
      return response.data
    } catch (error) {
      console.error('Failed to update customer status:', error)
      throw error
    }
  }
}

const customerRepository = new CustomerRepository()

export default customerRepository
