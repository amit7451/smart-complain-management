import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './routes/ProtectedRoute';
import MainLayout from './layouts/MainLayout';

import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Complaints from './pages/Complaints';
import AddComplaint from './pages/AddComplaint';
import ComplaintDetail from './pages/ComplaintDetails';
import Analytics from './pages/Analytics';
import AIAnalysis from './pages/AIAnalysis';

export default function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <BrowserRouter>
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            duration: 3500,
                            style: {
                                background: 'var(--toast-bg, #fff)',
                                color: 'var(--toast-text, #111827)',
                                borderRadius: '12px',
                                boxShadow: '0 10px 40px rgba(0,0,0,0.12)',
                                padding: '12px 16px',
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '14px',
                            },
                        }}
                    />
                    <Routes>
                        {/* Public routes */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/signup" element={<Signup />} />

                        {/* Protected routes */}
                        <Route
                            path="/"
                            element={
                                <ProtectedRoute>
                                    <MainLayout />
                                </ProtectedRoute>
                            }
                        >
                            <Route index element={<Navigate to="/dashboard" replace />} />
                            <Route path="dashboard" element={<Dashboard />} />
                            <Route path="complaints" element={<Complaints />} />
                            <Route path="complaints/new" element={<AddComplaint />} />
                            <Route path="complaints/:id" element={<ComplaintDetail />} />
                            <Route path="analytics" element={<Analytics />} />
                            <Route path="ai-analysis" element={<AIAnalysis />} />
                        </Route>

                        <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                </BrowserRouter>
            </AuthProvider>
        </ThemeProvider>
    );
}