import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login     from './pages/Login';
import Dashboard from './pages/Dashboard';
import StockIn   from './pages/StockIn';
import StockOut  from './pages/StockOut';
import Report    from './pages/Report';
import Users     from './pages/Users';

function PrivatePage({ children, adminOnly }) {
  return (
    <ProtectedRoute adminOnly={adminOnly}>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ style: { fontFamily: 'DM Sans, sans-serif', fontSize: '14px' } }} />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard"  element={<PrivatePage><Dashboard /></PrivatePage>} />
          <Route path="/stock-in"   element={<PrivatePage><StockIn /></PrivatePage>} />
          <Route path="/stock-out"  element={<PrivatePage><StockOut /></PrivatePage>} />
          <Route path="/report"     element={<PrivatePage><Report /></PrivatePage>} />
          <Route path="/users"      element={<PrivatePage adminOnly><Users /></PrivatePage>} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
