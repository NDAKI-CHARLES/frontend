import apiClient from './apiClient';

export const adminService = {
  // 6. Create Student
  createStudent: async (studentData) => {
    const response = await apiClient.post('admin/students', studentData);
    return response.data;
  },

  // 7. View Central Ledger
  getCentralLedger: async () => {
    const response = await apiClient.get('admin/ledger');
    return response.data;
  },

  // 8. Approve / Confirm Payment
  approvePayment: async (paymentId) => {
    const response = await apiClient.patch(`admin/payments/${paymentId}/approve`);
    return response.data;
  },

  // 9. View All Students
  getAllStudents: async () => {
    const response = await apiClient.get('admin/students');
    return response.data;
  }
};