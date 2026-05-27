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
import Fees from './pages/Fees';
import MedicalHistory from './pages/MedicalHistory';
import MyReviews from './pages/MyReviews';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';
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
        <ErrorBoundary>
            <Router>
                <AuthProvider>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        
                        {/* Protected Routes wrapped in Layout */}
                        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                            <Route path="/dashboard" element={<Dashboard />} />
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
                            <Route path="/appointments" element={<Appointments />} />
                            <Route path="/prescriptions" element={<Prescriptions />} />
                            <Route path="/bills" element={
                                <RoleRoute allowedRoles={['admin', 'patient', 'nurse']}>
                                    <Bills />
                                </RoleRoute>
                            } />
                            <Route path="/fees" element={
                                <RoleRoute allowedRoles={['doctor']}>
                                    <Fees />
                                </RoleRoute>
                            } />
                            <Route path="/medical-history" element={
                                <RoleRoute allowedRoles={['doctor']}>
                                    <MedicalHistory />
                                </RoleRoute>
                            } />
                            <Route path="/my-reviews" element={
                                <RoleRoute allowedRoles={['doctor']}>
                                    <MyReviews />
                                </RoleRoute>
                            } />
                            <Route path="/lab-reports" element={<LabReports />} />
                        </Route>

                        <Route path="/" element={<Navigate to="/dashboard" />} />
                    </Routes>
                </AuthProvider>
            </Router>
        </ErrorBoundary>
    );
}

export default App;
