import apiClient from './apiClient';

export const parentService = {
  // 3. View Student Details
  getStudentDetails: async () => {
    const response = await apiClient.get('parent/student');
    return response.data;
  },

  // 4. Make Fee Payment
  initiatePayment: async (paymentData) => {
    const response = await apiClient.post('parent/pay', paymentData);
    return response.data;
  },

  // 5. View Transaction History
  getTransactionHistory: async () => {
    const response = await apiClient.get('parent/history');
    return response.data;
  }
};