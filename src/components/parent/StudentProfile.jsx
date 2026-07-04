import React, { useState, useEffect } from 'react';
import { parentService } from '../../api/parentService';
import { User, ShieldCheck, Hash, School } from 'lucide-react';

export default function StudentProfile() {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        setLoading(true);
        const response = await parentService.getStudentDetails();
        // According to your API doc, the student details are nested inside response.data
        setStudent(response.data);
      } catch (err) {
        if (err.response && err.response.data) {
          setError(err.response.data.message || 'Failed to load student details.');
        } else {
          setError('Network error. Could not connect to server.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, []);

  if (loading) {
    return (
      <div className="w-full max-w-md mx-auto p-6 bg-white rounded-xl shadow-md border border-gray-100 flex justify-center items-center h-48">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-900"></div>
        <span className="ml-3 text-gray-500 font-medium">Loading student records...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-md mx-auto p-6 bg-red-50 rounded-xl border border-red-200 text-center">
        <p className="text-red-700 font-semibold mb-2">Error Encountered</p>
        <p className="text-sm text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
      {/* Accent Header Banner */}
      <div className="bg-blue-900 h-16 w-full relative flex items-center justify-between px-6">
        <span className="text-white font-semibold text-xs tracking-wider uppercase flex items-center gap-1.5">
          <ShieldCheck className="size-4 text-green-400" /> Linked Student Profile
        </span>
      </div>

      <div className="p-6 relative pt-10">
        {/* Overlapping Avatar Container */}
        <div className="absolute -top-10 left-6 bg-white p-1 rounded-full shadow-md border border-gray-100">
          <div className="bg-blue-50 text-blue-900 p-3 rounded-full">
            <User className="size-10" />
          </div>
        </div>

        {/* Student Name */}
        <div className="mb-6">
          <h3 className="text-2xl font-bold text-gray-800 tracking-tight">
            {student?.name || 'N/A'}
          </h3>
          <p className="text-xs text-gray-400 font-medium mt-0.5">FeeMaster Verified Account</p>
        </div>

        <hr className="border-gray-100 my-4" />

        {/* Meta Info Rows */}
        <div className="flex flex-col gap-4">
          {/* Registration Number Field */}
          <div className="flex items-center gap-3">
            <div className="bg-gray-50 p-2 rounded-lg text-gray-500">
              <Hash className="size-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Registration Number</p>
              <p className="text-base font-bold text-gray-700 tracking-wide">{student?.reg_number || 'N/A'}</p>
            </div>
          </div>

          {/* Class Field */}
          <div className="flex items-center gap-3">
            <div className="bg-gray-50 p-2 rounded-lg text-gray-500">
              <School className="size-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Assigned Class</p>
              <p className="text-base font-semibold text-gray-700">{student?.class || 'N/A'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}