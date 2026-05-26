import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Dashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                        <div className="flex items-center justify-between">
                            <h3 className="text-slate-500 text-sm font-medium">Appointments</h3>
                            <div className="bg-blue-100 text-blue-600 p-2 rounded-lg">
                                {/* SVG Icon Placeholder */}
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                            </div>
                        </div>
                        <p className="text-3xl font-bold text-slate-900 mt-4">2</p>
                        <p className="text-sm text-blue-600 mt-2 font-medium">Upcoming this week</p>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                        <div className="flex items-center justify-between">
                            <h3 className="text-slate-500 text-sm font-medium">Prescriptions</h3>
                            <div className="bg-indigo-100 text-indigo-600 p-2 rounded-lg">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                            </div>
                        </div>
                        <p className="text-3xl font-bold text-slate-900 mt-4">1</p>
                        <p className="text-sm text-slate-500 mt-2">Active medication</p>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                        <div className="flex items-center justify-between">
                            <h3 className="text-slate-500 text-sm font-medium">Lab Reports</h3>
                            <div className="bg-emerald-100 text-emerald-600 p-2 rounded-lg">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                            </div>
                        </div>
                        <p className="text-3xl font-bold text-slate-900 mt-4">0</p>
                        <p className="text-sm text-slate-500 mt-2">All results normal</p>
                    </div>
                </div>

                {/* Dashboard Content area */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 min-h-[400px] flex items-center justify-center text-slate-400">
                    <p>More module content will appear here based on the user's role ({user?.role}).</p>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
