import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

const Dashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/dashboard/stats');
                setStats(response.data);
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Top Navigation Bar */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center">
                            <span className="text-2xl font-bold text-blue-600 tracking-tight mr-10">CareSync</span>
                            
                            <nav className="hidden md:flex space-x-8">
                                <Link to="/dashboard" className="text-slate-900 font-medium border-b-2 border-blue-600 px-1 py-5">Overview</Link>
                                
                                {['admin', 'doctor', 'nurse'].includes(user?.role) && (
                                    <Link to="/patients" className="text-slate-500 hover:text-slate-900 font-medium border-b-2 border-transparent hover:border-slate-300 px-1 py-5 transition-colors">Patients</Link>
                                )}
                                
                                {['admin', 'patient', 'nurse'].includes(user?.role) && (
                                    <Link to="/doctors" className="text-slate-500 hover:text-slate-900 font-medium border-b-2 border-transparent hover:border-slate-300 px-1 py-5 transition-colors">Doctors</Link>
                                )}
                                
                                <Link to="/appointments" className="text-slate-500 hover:text-slate-900 font-medium border-b-2 border-transparent hover:border-slate-300 px-1 py-5 transition-colors">Appointments</Link>
                                <Link to="/prescriptions" className="text-slate-500 hover:text-slate-900 font-medium border-b-2 border-transparent hover:border-slate-300 px-1 py-5 transition-colors">Prescriptions</Link>
                                <Link to="/bills" className="text-slate-500 hover:text-slate-900 font-medium border-b-2 border-transparent hover:border-slate-300 px-1 py-5 transition-colors">Billing</Link>
                                <Link to="/lab-reports" className="text-slate-500 hover:text-slate-900 font-medium border-b-2 border-transparent hover:border-slate-300 px-1 py-5 transition-colors">Lab Reports</Link>
                            </nav>
                        </div>
                        <div className="flex items-center space-x-4">
                            <div className="flex flex-col text-right">
                                <span className="text-sm font-medium text-slate-900">{user?.name}</span>
                                <span className="text-xs text-slate-500 capitalize">{user?.role}</span>
                            </div>
                            <button 
                                onClick={handleLogout}
                                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
                    <p className="mt-2 text-slate-600">Welcome back, {user?.name}. Here is an overview of your health records.</p>
                </div>

                {/* Dashboard Stats */}
                {!loading && stats && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        {user?.role === 'patient' && (
                            <>
                                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-slate-500 text-sm font-medium">My Appointments</h3>
                                        <div className="bg-blue-100 text-blue-600 p-2 rounded-lg">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                        </div>
                                    </div>
                                    <p className="text-3xl font-bold text-slate-900 mt-4">{stats.appointments}</p>
                                    <p className="text-sm text-slate-500 mt-2 font-medium">Total booked</p>
                                </div>
                                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-slate-500 text-sm font-medium">Unpaid Bills</h3>
                                        <div className="bg-red-100 text-red-600 p-2 rounded-lg">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                        </div>
                                    </div>
                                    <p className="text-3xl font-bold text-slate-900 mt-4">{stats.unpaid_bills}</p>
                                    <p className="text-sm text-red-600 mt-2 font-medium">Action required</p>
                                </div>
                            </>
                        )}

                        {user?.role === 'doctor' && (
                            <>
                                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-slate-500 text-sm font-medium">My Appointments</h3>
                                        <div className="bg-blue-100 text-blue-600 p-2 rounded-lg">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                        </div>
                                    </div>
                                    <p className="text-3xl font-bold text-slate-900 mt-4">{stats.appointments}</p>
                                </div>
                                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-slate-500 text-sm font-medium">Total Patients</h3>
                                        <div className="bg-emerald-100 text-emerald-600 p-2 rounded-lg">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5V10l-10-8-10 8v10h5m5-8v8m-5-8h10"></path></svg>
                                        </div>
                                    </div>
                                    <p className="text-3xl font-bold text-slate-900 mt-4">{stats.patients}</p>
                                </div>
                            </>
                        )}

                        {['admin', 'nurse'].includes(user?.role) && (
                            <>
                                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-slate-500 text-sm font-medium">Total Patients</h3>
                                        <div className="bg-indigo-100 text-indigo-600 p-2 rounded-lg">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                                        </div>
                                    </div>
                                    <p className="text-3xl font-bold text-slate-900 mt-4">{stats.total_patients}</p>
                                </div>
                                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-slate-500 text-sm font-medium">Total Doctors</h3>
                                        <div className="bg-emerald-100 text-emerald-600 p-2 rounded-lg">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5V10l-10-8-10 8v10h5m5-8v8m-5-8h10"></path></svg>
                                        </div>
                                    </div>
                                    <p className="text-3xl font-bold text-slate-900 mt-4">{stats.total_doctors}</p>
                                </div>
                                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-slate-500 text-sm font-medium">Total Appointments</h3>
                                        <div className="bg-blue-100 text-blue-600 p-2 rounded-lg">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                        </div>
                                    </div>
                                    <p className="text-3xl font-bold text-slate-900 mt-4">{stats.total_appointments}</p>
                                </div>
                                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-slate-500 text-sm font-medium">Pending Approvals</h3>
                                        <div className="bg-orange-100 text-orange-600 p-2 rounded-lg">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                        </div>
                                    </div>
                                    <p className="text-3xl font-bold text-slate-900 mt-4">{stats.pending_appointments}</p>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* Quick Actions Panel */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 min-h-[300px]">
                    <h2 className="text-xl font-bold text-slate-900 mb-6">Quick Actions</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {user?.role === 'patient' && (
                            <Link to="/appointments" className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors border border-slate-200">
                                <span className="text-blue-600 mb-2">
                                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                                </span>
                                <span className="text-sm font-medium text-slate-700">Book Appointment</span>
                            </Link>
                        )}
                        
                        {['admin', 'doctor', 'nurse'].includes(user?.role) && (
                            <Link to="/patients" className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors border border-slate-200">
                                <span className="text-indigo-600 mb-2">
                                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                                </span>
                                <span className="text-sm font-medium text-slate-700">View Patients</span>
                            </Link>
                        )}
                        
                        <Link to="/prescriptions" className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors border border-slate-200">
                            <span className="text-emerald-600 mb-2">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                            </span>
                            <span className="text-sm font-medium text-slate-700">Prescriptions</span>
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
