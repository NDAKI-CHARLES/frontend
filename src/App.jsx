import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { useEffect, useState } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import { authService } from './api/authService';
import ParentDashboard from "./components/parent/ParentDashboard";
import AdminDashboard from './components/admin/AdminDashboard';


export default function App() {
  // Read initial security session context straight from physical device storage
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('feemaster_user');
    return stored ? JSON.parse(stored) : null;
  });

  // Executed by Login.jsx upon a valid backend API validation response
  const handleAuthSuccess = () => {
    const storedUser = localStorage.getItem('feemaster_user');
    setUser(storedUser ? JSON.parse(storedUser) : null);
  };

  // Shared application-wide cleanup handler to flush tokens and clear layout states
  const handleGlobalLogout = () => {
    localStorage.removeItem('feemaster_token');
    localStorage.removeItem('feemaster_user');
    setUser(null); // Instantly clears state, prompting automatic redirect to login
  };

  /**
   * Route Guard Wrapper Component
   * Validates both structural login context and specific account role strings
   */
  const ProtectedRoute = ({ allowedRole, children }) => {
    if (!user) {
      return <Navigate to="/login" replace />;
    }
    if (user.role !== allowedRole) {
      // Bounce misrouted sessions directly to their appropriate dashboard homebase
      return <Navigate to={user.role === 'admin' ? '/admin' : '/parent'} replace />;
    }
    return children;
  };

  return (
    <BrowserRouter>
      <Routes>
        
        {/* PUBLIC AUTHENTICATION PORTALS */}
        <Route 
          path="/login" 
          element={
            user ? (
              <Navigate to={user.role === 'admin' ? '/admin' : '/parent'} replace />
            ) : (
              <Login onAuthSuccess={handleAuthSuccess} />
            )
          } 
        />
        <Route 
          path="/register" 
          element={
            user ? (
              <Navigate to={user.role === 'admin' ? '/admin' : '/parent'} replace />
            ) : (
              <Register />
            )
          } 
        />

        {/* ROLE-RESTRICTED PROTECTED DASHBOARDS */}
        <Route 
          path="/parent" 
          element={
            <ProtectedRoute allowedRole="parent">
              <ParentDashboard onLogout={handleGlobalLogout} />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/admin" 
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboard onLogout={handleGlobalLogout} />
            </ProtectedRoute>
          } 
        />

        {/* CATCH-ALL ROUTE FALLBACK MANAGEMENT */}
        <Route 
          path="*" 
          element={
            <Navigate 
              to={user ? (user.role === 'admin' ? '/admin' : '/parent') : '/login'} 
              replace 
            />
          } 
        />

      </Routes>
    </BrowserRouter>
  );
}