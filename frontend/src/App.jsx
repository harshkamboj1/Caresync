import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import Doctors from './pages/Doctors';
import DoctorProfile from './pages/DoctorProfile';
import Appointments from './pages/Appointments';
import Prescriptions from './pages/Prescriptions';
import Bills from './pages/Bills';
import LabReports from './pages/LabReports';

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useContext(AuthContext);
    if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
    return user ? children : <Navigate to="/login" />;
};

const RoleRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useContext(AuthContext);
    if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
    return user && allowedRoles.includes(user.role) ? children : <Navigate to="/dashboard" />;
};

function App() {
  return (
    <Router>
        <AuthProvider>
            <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/dashboard" element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    } />
                    <Route path="/patients" element={
                        <RoleRoute allowedRoles={['admin', 'doctor', 'nurse']}>
                            <Patients />
                        </RoleRoute>
                    } />
                    <Route path="/doctors" element={
                        <RoleRoute allowedRoles={['admin', 'patient', 'nurse']}>
                            <Doctors />
                        </RoleRoute>
                    } />
                    <Route path="/doctors/:id" element={
                        <RoleRoute allowedRoles={['admin', 'patient', 'nurse']}>
                            <DoctorProfile />
                        </RoleRoute>
                    } />
                    <Route path="/appointments" element={
                        <ProtectedRoute>
                            <Appointments />
                        </ProtectedRoute>
                    } />
                    <Route path="/prescriptions" element={
                        <ProtectedRoute>
                            <Prescriptions />
                        </ProtectedRoute>
                    } />
                    <Route path="/bills" element={
                        <ProtectedRoute>
                            <Bills />
                        </ProtectedRoute>
                    } />
                    <Route path="/lab-reports" element={
                        <ProtectedRoute>
                            <LabReports />
                        </ProtectedRoute>
                    } />
                    <Route path="/" element={<Navigate to="/dashboard" />} />
                </Routes>
            </div>
        </AuthProvider>
    </Router>
  );
}

export default App;
