import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link, useOutletContext } from 'react-router-dom';
import api from '../api/axios';

const Dashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const { openProfileModal } = useOutletContext() || {};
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
        <div className="w-full min-h-full flex flex-col">
            {/* Hero / Banner Area */}
            <div className="relative pt-16 pb-28 overflow-hidden rounded-b-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.3)] border-b border-white/5">
                {/* Smooth Gradient Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#0B1120] via-[#0f172a] to-[#1e1b4b] z-0"></div>
                
                {/* Glowing Accents */}
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] pointer-events-none z-0"></div>
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none z-0"></div>

                {/* Subtle Grid Pattern overlay */}
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMiI+PHBhdGggZD0iTTM2IDM0djI2aDJWMzRoMjZ2LTJoLTI2VjBoLTJ2MjZIMHYyaDI2djZ6Ii8+PC9nPjwvZz48L3N2Zz4=')] z-0"></div>

                <div className="w-full px-6 lg:px-12 relative z-10 flex flex-col md:flex-row md:items-center justify-between">
                    <div>
                        <div className="inline-flex items-center space-x-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-3 py-1 mb-4">
                            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
                            <span className="text-xs font-medium text-blue-300 uppercase tracking-wider">Secure Connection</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-blue-200 tracking-tight">
                            Welcome back, {user?.name}
                        </h1>
                        <p className="mt-4 text-lg text-slate-400 font-light max-w-2xl leading-relaxed">
                            Access your comprehensive health overview, manage appointments, and monitor patient progress seamlessly.
                        </p>
                    </div>
                    {/* Decorative abstract element */}
                    <div className="hidden lg:block relative mt-8 md:mt-0">
                        <div className="w-32 h-32 border-2 border-dashed border-cyan-500/30 rounded-full animate-[spin_20s_linear_infinite] flex items-center justify-center">
                            <div className="w-24 h-24 bg-gradient-to-tr from-blue-600/20 to-teal-400/20 rounded-full backdrop-blur-xl border border-white/10 flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.2)]">
                                <svg className="w-10 h-10 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <main className="w-full px-6 lg:px-12 -mt-16 relative z-20 pb-16 flex-1">
                {/* Dashboard Stats Grid */}
                {!loading && stats && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                        {user?.role === 'patient' && (
                            <>
                                <StatCard 
                                    title="My Appointments" 
                                    value={stats.appointments} 
                                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>}
                                    color="blue"
                                />
                                <StatCard 
                                    title="Unpaid Bills" 
                                    value={stats.unpaid_bills} 
                                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>}
                                    color="red"
                                />
                            </>
                        )}

                        {user?.role === 'doctor' && (
                            <>
                                <StatCard 
                                    title="My Appointments" 
                                    value={stats.appointments} 
                                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>}
                                    color="blue"
                                />
                                <StatCard 
                                    title="Total Patients" 
                                    value={stats.patients} 
                                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5V10l-10-8-10 8v10h5m5-8v8m-5-8h10"></path></svg>}
                                    color="teal"
                                />
                            </>
                        )}

                        {['admin', 'nurse'].includes(user?.role) && (
                            <>
                                <StatCard 
                                    title="Total Patients" 
                                    value={stats.total_patients} 
                                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>}
                                    color="indigo"
                                />
                                <StatCard 
                                    title="Total Doctors" 
                                    value={stats.total_doctors} 
                                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5V10l-10-8-10 8v10h5m5-8v8m-5-8h10"></path></svg>}
                                    color="teal"
                                />
                                <StatCard 
                                    title="Total Appointments" 
                                    value={stats.total_appointments} 
                                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>}
                                    color="blue"
                                />
                                <StatCard 
                                    title="Pending Approvals" 
                                    value={stats.pending_appointments} 
                                    icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>}
                                    color="orange"
                                />
                            </>
                        )}
                    </div>
                )}

                {/* Quick Actions Panel */}
                <div className="bg-white/[0.03] backdrop-blur-xl rounded-3xl border border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.12)] p-8 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-cyan-400 to-teal-400 opacity-50"></div>
                    <h2 className="text-xl font-bold text-white mb-6 flex items-center">
                        <svg className="w-5 h-5 mr-3 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                        Quick Actions
                    </h2>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {user?.role === 'patient' && (
                            <>
                                <QuickActionButton 
                                    to="/doctors" 
                                    icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4v16m8-8H4"></path>}
                                    label="Book Appointment"
                                    color="blue"
                                />
                                <QuickActionButton 
                                    onClick={openProfileModal} 
                                    icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>}
                                    label="Update Profile"
                                    color="teal"
                                    isButton
                                />
                            </>
                        )}
                        
                        {['admin', 'doctor', 'nurse'].includes(user?.role) && (
                            <QuickActionButton 
                                to="/patients" 
                                icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>}
                                label="View Patients"
                                color="indigo"
                            />
                        )}
                        
                        <QuickActionButton 
                            to="/prescriptions" 
                            icon={<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path>}
                            label="Prescriptions"
                            color="cyan"
                        />
                    </div>
                </div>
            </main>
        </div>
    );
};

// Reusable Stat Card Component
const StatCard = ({ title, value, icon, color }) => {
    const colorMap = {
        blue: "from-blue-500/20 to-blue-600/5 text-blue-400 border-blue-500/30 group-hover:shadow-[0_0_20px_rgba(37,99,235,0.2)]",
        teal: "from-teal-500/20 to-teal-600/5 text-teal-400 border-teal-500/30 group-hover:shadow-[0_0_20px_rgba(20,184,166,0.2)]",
        indigo: "from-indigo-500/20 to-indigo-600/5 text-indigo-400 border-indigo-500/30 group-hover:shadow-[0_0_20px_rgba(79,70,229,0.2)]",
        cyan: "from-cyan-500/20 to-cyan-600/5 text-cyan-400 border-cyan-500/30 group-hover:shadow-[0_0_20px_rgba(6,182,212,0.2)]",
        red: "from-red-500/20 to-red-600/5 text-red-400 border-red-500/30 group-hover:shadow-[0_0_20px_rgba(239,68,68,0.2)]",
        orange: "from-orange-500/20 to-orange-600/5 text-orange-400 border-orange-500/30 group-hover:shadow-[0_0_20px_rgba(249,115,22,0.2)]"
    };

    return (
        <div className="bg-white/[0.04] backdrop-blur-xl p-6 rounded-2xl border border-white/10 hover:bg-white/[0.06] transition-all duration-300 shadow-[0_8px_30px_rgb(0,0,0,0.12)] relative overflow-hidden group">
            {/* Hover Glow Effect */}
            <div className={`absolute -inset-0.5 bg-gradient-to-br ${colorMap[color].split(' ')[0]} ${colorMap[color].split(' ')[1]} opacity-0 group-hover:opacity-100 transition duration-500 blur-xl rounded-2xl z-0`}></div>
            
            <div className="relative z-10 flex items-center justify-between">
                <div>
                    <h3 className="text-slate-400 text-sm font-medium tracking-wide">{title}</h3>
                    <p className="text-4xl font-extrabold text-white mt-3 tracking-tight">{value}</p>
                </div>
                <div className={`p-3 rounded-xl bg-gradient-to-br ${colorMap[color]} border backdrop-blur-sm transition-all duration-300`}>
                    {icon}
                </div>
            </div>
        </div>
    );
};

// Reusable Quick Action Component
const QuickActionButton = ({ to, onClick, icon, label, color, isButton }) => {
    const colorClasses = {
        blue: "text-blue-400 group-hover:text-blue-300 bg-blue-500/10 border-blue-500/20",
        teal: "text-teal-400 group-hover:text-teal-300 bg-teal-500/10 border-teal-500/20",
        indigo: "text-indigo-400 group-hover:text-indigo-300 bg-indigo-500/10 border-indigo-500/20",
        cyan: "text-cyan-400 group-hover:text-cyan-300 bg-cyan-500/10 border-cyan-500/20",
    };

    const content = (
        <>
            <span className={`p-4 rounded-2xl mb-4 transition-all duration-300 border ${colorClasses[color]} group-hover:scale-110 group-hover:shadow-lg`}>
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">{icon}</svg>
            </span>
            <span className="text-sm font-semibold text-slate-300 group-hover:text-white transition-colors">{label}</span>
        </>
    );

    const baseClasses = "flex flex-col items-center justify-center p-6 bg-white/[0.02] rounded-2xl hover:bg-white/[0.06] transition-all duration-300 border border-white/5 hover:border-white/20 shadow-lg group cursor-pointer text-center relative overflow-hidden";

    if (isButton) {
        return (
            <button onClick={onClick} className={baseClasses}>
                {content}
            </button>
        );
    }

    return (
        <Link to={to} className={baseClasses}>
            {content}
        </Link>
    );
};

export default Dashboard;
