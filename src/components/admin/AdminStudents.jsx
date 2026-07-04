import React, { useState, useEffect } from 'react';
import { adminService } from '../../api/adminService';
import { UserPlus, Users, School, Hash, Mail, Phone, Loader2, AlertCircle, CheckCircle } from 'lucide-react';

export default function AdminStudents() {
  // List States
  const [students, setStudents] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState(null);

  // Form States
  const [formData, setFormData] = useState({
    name: '',
    reg_number: '',
    class: '',
    parent_id: '' // Optional integer
  });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);
  const [formSuccess, setFormSuccess] = useState(null);

  const fetchStudents = async () => {
    setListLoading(true);
    setListError(null);
    try {
      const response = await adminService.getAllStudents();
      setStudents(response.data || []);
    } catch (err) {
      if (err.response && err.response.data) {
        setListError(err.response.data.message || 'Failed to retrieve student records.');
      } else {
        setListError('Network error syncing student directory.');
      }
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setFormLoading(true);

    // Format payload cleanly (turn parent_id into integer or omit if empty)
    const payload = {
      ...formData,
      parent_id: formData.parent_id.trim() !== '' ? parseInt(formData.parent_id, 10) : undefined
    };

    try {
      const response = await adminService.createStudent(payload);
      if (response.status === 'success') {
        setFormSuccess(response.message || 'Student record created successfully!');
        // Reset form fields
        setFormData({ name: '', reg_number: '', class: '', parent_id: '' });
        // Refresh the student list side panel
        fetchStudents();
      }
    } catch (err) {
      if (err.response && err.response.data) {
        setFormError(err.response.data.message || 'Validation error creating student.');
      } else {
        setFormError('Network communication failure.');
      }
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-12 gap-6 w-full">
      
      {/* 1. Left Side Column - Create Student Form (Takes 4 Grid lines) */}
      <div className="col-span-12 lg:col-span-4 bg-white p-6 rounded-xl shadow-md border border-gray-100 self-start">
        <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-50">
          <UserPlus className="text-blue-900 size-5" />
          <h3 className="text-lg font-bold text-gray-800">Add New Student</h3>
        </div>

        {formError && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 border border-red-100 text-xs rounded-lg font-medium flex items-start gap-1.5">
            <AlertCircle className="size-4 shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        {formSuccess && (
          <div className="mb-4 p-3 bg-green-50 text-green-700 border border-green-100 text-xs rounded-lg font-medium flex items-start gap-1.5">
            <CheckCircle className="size-4 shrink-0 mt-0.5" />
            <span>{formSuccess}</span>
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Full Name *</label>
            <input 
              type="text" 
              name="name" 
              value={formData.name} 
              onChange={handleInputChange} 
              required 
              placeholder="e.g. Bob Student"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Registration Number *</label>
            <input 
              type="text" 
              name="reg_number" 
              value={formData.reg_number} 
              onChange={handleInputChange} 
              required 
              placeholder="e.g. STU-2024-002"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Class / Form Designation *</label>
            <input 
              type="text" 
              name="class" 
              value={formData.class} 
              onChange={handleInputChange} 
              required 
              placeholder="e.g. Form 1B"
              maxLength={50}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Assign Parent ID (Optional)</label>
            <input 
              type="number" 
              name="parent_id" 
              value={formData.parent_id} 
              onChange={handleInputChange} 
              placeholder="e.g. 2"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-transparent"
            />
            <span className="text-[10px] text-gray-400 mt-1 block">Links an existing primary parent user ID database entity.</span>
          </div>

          <button
            type="submit"
            disabled={formLoading}
            className="w-full bg-blue-900 hover:bg-blue-950 text-white font-semibold py-2 rounded-lg text-sm transition duration-200 disabled:bg-gray-200 disabled:text-gray-400 cursor-pointer flex items-center justify-center gap-2 mt-2"
          >
            {formLoading && <Loader2 className="size-4 animate-spin" />}
            {formLoading ? 'Saving Record...' : 'Create Student Record'}
          </button>
        </form>
      </div>

      {/* 2. Right Side Column - View Directory List (Takes 8 Grid lines) */}
      <div className="col-span-12 lg:col-span-8 bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="text-blue-900 size-5" />
            <h3 className="text-lg font-bold text-gray-800">Student Directory</h3>
          </div>
          <span className="text-xs bg-gray-100 font-bold text-gray-600 px-2.5 py-1 rounded-full">
            Total: {students.length}
          </span>
        </div>

        {listLoading ? (
          <div className="p-12 flex flex-col justify-center items-center h-64">
            <Loader2 className="animate-spin text-blue-900 size-8" />
            <span className="text-gray-400 text-sm font-medium mt-3">Syncing records...</span>
          </div>
        ) : listError ? (
          <div className="m-6 p-4 bg-red-50 text-red-700 border border-red-100 text-sm rounded-lg font-medium">
            {listError}
          </div>
        ) : students.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-sm font-medium">
            No student records registered in FeeMaster.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-400 font-bold text-xs uppercase tracking-wider border-b border-gray-100">
                  <th className="py-3.5 px-6">Student Info</th>
                  <th className="py-3.5 px-6">Reg No / Class</th>
                  <th className="py-3.5 px-6">Linked Parent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-sm text-gray-700">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50/50 transition">
                    {/* Student Identity */}
                    <td className="py-4 px-6 font-bold text-gray-800">
                      <div>
                        <p>{student.name}</p>
                        <p className="text-[10px] text-gray-400 font-normal mt-0.5">DB ID: #{student.id}</p>
                      </div>
                    </td>
                    {/* Reg and Class */}
                    <td className="py-4 px-6 font-medium">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-mono text-gray-600 font-bold bg-gray-100 px-1.5 py-0.5 rounded text-xs self-start">
                          {student.reg_number}
                        </span>
                        <span className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                          <School className="size-3" /> {student.class}
                        </span>
                      </div>
                    </td>
                    {/* Parent Context Info */}
                    <td className="py-4 px-6 text-xs font-normal text-gray-500">
                      {student.parent ? (
                        <div className="flex flex-col gap-1">
                          <p className="font-bold text-gray-700 text-sm">{student.parent.name}</p>
                          <span className="flex items-center gap-1"><Mail className="size-3.5" /> {student.parent.email}</span>
                          <span className="flex items-center gap-1"><Phone className="size-3.5" /> {student.parent.phone}</span>
                        </div>
                      ) : (
                        <span className="text-amber-600 font-semibold italic bg-amber-50 px-2 py-0.5 border border-amber-200 rounded">
                          Unlinked Account
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}