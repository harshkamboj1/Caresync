import { useContext, useState, useEffect, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { NavLink, useNavigate, Outlet, useLocation } from 'react-router-dom';
import api from '../api/axios';

const Layout = () => {
    const { user, setUser, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();
    const mainRef = useRef(null);

    // Reset window scroll and main viewport scroll on route transitions
    useEffect(() => {
        window.scrollTo(0, 0);
        if (document.body) {
            document.body.scrollTop = 0;
        }
        if (document.documentElement) {
            document.documentElement.scrollTop = 0;
        }
        if (mainRef.current) {
            mainRef.current.scrollTop = 0;
        }
    }, [location.pathname]);

    // Menu and Modal States
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
    const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);

    // Profile Edit Form States
    const [name, setName] = useState('');
    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreview, setPhotoPreview] = useState('');

    // Doctor details form states
    const [specialization, setSpecialization] = useState('');
    const [experienceYears, setExperienceYears] = useState('');
    const [qualification, setQualification] = useState('');
    const [bio, setBio] = useState('');

    // Patient details form states
    const [phone, setPhone] = useState('');
    const [bloodGroup, setBloodGroup] = useState('');
    const [address, setAddress] = useState('');
    const [dateOfBirth, setDateOfBirth] = useState('');

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    // Synchronize fields when edit modal is opened
    useEffect(() => {
        if (isEditModalOpen && user) {
            setName(user.name || '');
            setPhotoPreview(user.profile_photo || '');
            setPhotoFile(null);
            setError('');

            if (user.role === 'doctor') {
                const doc = user.doctor || {};
                setSpecialization(doc.specialization || '');
                setExperienceYears(doc.experience_years || '');
                setQualification(doc.qualification || '');
                setBio(doc.bio || '');
            } else if (user.role === 'patient') {
                const pat = user.patient || {};
                setPhone(pat.phone || '');
                setBloodGroup(pat.blood_group || '');
                setAddress(pat.address || '');
                setDateOfBirth(pat.date_of_birth || '');
            }
        }
    }, [isEditModalOpen, user]);

    // Fetch notifications
    useEffect(() => {
        if (user) {
            fetchNotifications();
            // Optional: Set up a polling interval for realtime feel
            const interval = setInterval(fetchNotifications, 30000); // every 30s
            return () => clearInterval(interval);
        }
    }, [user]);

    const fetchNotifications = async () => {
        try {
            const response = await api.get('/notifications');
            setNotifications(response.data);
        } catch (err) {
            console.error("Failed to fetch notifications", err);
        }
    };

    const unreadCount = notifications.filter(n => !n.is_read).length;

    const markAsRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, is_read: true } : n));
        } catch (err) {
            console.error("Failed to mark notification as read", err);
        }
    };

    const markAllAsRead = async () => {
        try {
            await api.put('/notifications/read-all');
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        } catch (err) {
            console.error("Failed to mark all as read", err);
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPhotoFile(file);
            setPhotoPreview(URL.createObjectURL(file));
        }
    };

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('name', name);
            if (photoFile) {
                formData.append('profile_photo', photoFile);
            }

            if (user?.role === 'doctor') {
                formData.append('specialization', specialization);
                formData.append('experience_years', experienceYears);
                formData.append('qualification', qualification);
                formData.append('bio', bio);
            } else if (user?.role === 'patient') {
                formData.append('phone', phone);
                formData.append('blood_group', bloodGroup);
                formData.append('address', address);
                formData.append('date_of_birth', dateOfBirth);
            }

            const response = await api.post('/profile', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            setUser(response.data.user);
            setIsEditModalOpen(false);
            setPhotoFile(null);
        } catch (err) {
            console.error("Profile update error:", err);
            setError(err.response?.data?.message || 'Failed to update profile. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const navLinkClass = ({ isActive }) =>
        `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 font-semibold text-sm ${
            isActive
                ? 'bg-cyan-500/10 text-cyan-400 border-l-4 border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
        }`;

    return (
        <div className="bg-[#0B1120] text-slate-200 flex h-full w-full overflow-hidden relative font-sans">
            {/* Global Subtle Background */}
            <div className="fixed inset-0 bg-[url('https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-5 pointer-events-none mix-blend-screen z-0"></div>

            {/* Mobile Sidebar Backdrop Overlay */}
            {isMobileSidebarOpen && (
                <div 
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden"
                    onClick={() => setIsMobileSidebarOpen(false)}
                ></div>
            )}

            {/* VERTICAL SIDEBAR (Left Panel) */}
            <aside className={`fixed inset-y-0 left-0 w-64 bg-[#0B1120]/95 backdrop-blur-xl border-r border-white/5 shadow-[4px_0_24px_rgba(0,0,0,0.2)] p-6 flex flex-col h-full z-50 transition-transform duration-300 md:relative md:translate-x-0 ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                {/* Logo and Mobile Close */}
                <div className="flex items-center justify-between mb-8 pb-5 border-b border-slate-800/50">
                    <span className="text-2xl font-extrabold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent tracking-tight flex items-center">
                        <svg className="w-8 h-8 text-blue-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path>
                        </svg>
                        CareSync
                    </span>
                    <button className="md:hidden text-slate-400 hover:text-white" onClick={() => setIsMobileSidebarOpen(false)}>
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>

                {/* Sidebar Navigation */}
                <nav className="flex-1 space-y-2 overflow-y-auto no-scrollbar">
                    <NavLink to="/dashboard" className={navLinkClass} onClick={() => setIsMobileSidebarOpen(false)}>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
                        <span>Overview</span>
                    </NavLink>
                    
                    {['admin', 'doctor', 'nurse'].includes(user?.role) && (
                        <NavLink to="/patients" className={navLinkClass} onClick={() => setIsMobileSidebarOpen(false)}>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5V10l-10-8-10 8v10h5m5-8v8m-5-8h10"></path></svg>
                            <span>Patients</span>
                        </NavLink>
                    )}
                    
                    {['admin', 'patient', 'nurse'].includes(user?.role) && (
                        <NavLink to="/doctors" className={navLinkClass} onClick={() => setIsMobileSidebarOpen(false)}>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                            <span>Doctors</span>
                        </NavLink>
                    )}
                    
                    <NavLink to="/appointments" className={navLinkClass} onClick={() => setIsMobileSidebarOpen(false)}>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                        <span>Appointments</span>
                    </NavLink>
                    
                    <NavLink to="/prescriptions" className={navLinkClass} onClick={() => setIsMobileSidebarOpen(false)}>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                        <span>Prescriptions</span>
                    </NavLink>
                    
                    {user?.role === 'patient' && (
                        <NavLink to="/bills" className={navLinkClass} onClick={() => setIsMobileSidebarOpen(false)}>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            <span>Billing</span>
                        </NavLink>
                    )}

                    {user?.role === 'doctor' && (
                        <>
                            <NavLink to="/fees" className={navLinkClass} onClick={() => setIsMobileSidebarOpen(false)}>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                <span>Fees</span>
                            </NavLink>
                            <NavLink to="/medical-history" className={navLinkClass} onClick={() => setIsMobileSidebarOpen(false)}>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                </svg>
                                <span>Medical History</span>
                            </NavLink>
                            <NavLink to="/my-reviews" className={navLinkClass} onClick={() => setIsMobileSidebarOpen(false)}>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path>
                                </svg>
                                <span>My Reviews</span>
                            </NavLink>
                        </>
                    )}
                    
                    <NavLink to="/lab-reports" className={navLinkClass} onClick={() => setIsMobileSidebarOpen(false)}>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                        <span>Lab Reports</span>
                    </NavLink>

                    <button 
                        onClick={() => {
                            setIsMobileSidebarOpen(false);
                            setIsEditModalOpen(true);
                        }} 
                        className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all font-semibold text-sm text-slate-400 hover:text-white hover:bg-slate-800/60 text-left cursor-pointer"
                    >
                        <svg className="w-5 h-5 text-slate-400 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                        </svg>
                        <span>My Profile</span>
                    </button>
                </nav>

                {/* Sidebar Footer */}
                <div className="pt-4 border-t border-slate-800/50 text-slate-500 text-xs text-center">
                    CareSync Portal • Secure
                </div>
            </aside>

            {/* RIGHT MAIN VIEWPORT */}
            <div className="flex-1 flex flex-col h-full overflow-hidden relative z-10">
                
                {/* TOP NAVIGATION BAR */}
                <header className="bg-[#0B1120]/80 backdrop-blur-xl border-b border-white/5 h-20 px-6 lg:px-12 flex items-center justify-between flex-shrink-0 z-40 relative shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
                    <div className="flex items-center space-x-6">
                        {/* Mobile Hamburguer Toggle */}
                        <button className="md:hidden text-slate-400 hover:text-white transition-colors" onClick={() => setIsMobileSidebarOpen(true)}>
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
                        </button>
                        
                        <div className="flex items-center space-x-8">
                            <NavLink to="/dashboard" className={({ isActive }) => `text-sm font-semibold transition-colors ${isActive ? 'text-cyan-400' : 'text-slate-400 hover:text-white'}`}>Home</NavLink>
                            <button onClick={() => setIsAboutModalOpen(true)} className="text-sm font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer">About</button>
                        </div>
                    </div>

                    {/* Right profile area */}
                    <div className="flex items-center space-x-6">
                        {/* Notification Bell */}
                        <div className="relative">
                            <button 
                                onClick={() => setIsNotificationDropdownOpen(!isNotificationDropdownOpen)}
                                className="relative text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
                                {unreadCount > 0 && (
                                    <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-[#0B1120]"></span>
                                )}
                            </button>

                            {/* Notification Dropdown */}
                            {isNotificationDropdownOpen && (
                                <div className="absolute right-0 mt-3 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] z-50 overflow-hidden flex flex-col max-h-[400px]">
                                    <div className="px-4 py-3 border-b border-slate-800/80 flex justify-between items-center bg-slate-850/50">
                                        <h3 className="text-sm font-bold text-white flex items-center">
                                            <svg className="w-4 h-4 mr-2 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
                                            Notifications
                                        </h3>
                                        {unreadCount > 0 && (
                                            <button onClick={markAllAsRead} className="text-xs text-blue-400 hover:text-blue-300 font-medium transition cursor-pointer">
                                                Mark all read
                                            </button>
                                        )}
                                    </div>
                                    <div className="overflow-y-auto no-scrollbar flex-1">
                                        {notifications.length === 0 ? (
                                            <div className="py-6 text-center text-slate-500 text-sm">
                                                No notifications yet.
                                            </div>
                                        ) : (
                                            notifications.map(notif => (
                                                <div 
                                                    key={notif._id} 
                                                    onClick={() => {
                                                        if (!notif.is_read) markAsRead(notif._id);
                                                        setIsNotificationDropdownOpen(false);
                                                        // Optional: navigate based on type
                                                    }}
                                                    className={`px-4 py-3 border-b border-slate-800/50 hover:bg-slate-800/50 transition cursor-pointer ${notif.is_read ? 'opacity-60' : 'bg-blue-900/10'}`}
                                                >
                                                    <p className={`text-sm ${notif.is_read ? 'text-slate-400' : 'text-slate-200 font-medium'}`}>
                                                        {notif.message}
                                                    </p>
                                                    <p className="text-[10px] text-slate-500 mt-1">
                                                        {new Date(notif.created_at).toLocaleString()}
                                                    </p>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="relative">
                            <button 
                                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                                className="flex items-center space-x-3 bg-slate-850 hover:bg-slate-800 border border-slate-800 hover:border-slate-750 px-4 py-2 rounded-2xl transition cursor-pointer"
                            >
                                {user?.profile_photo ? (
                                    <img 
                                        src={user.profile_photo} 
                                        alt="Avatar" 
                                        className="h-8 w-8 rounded-full object-cover border border-slate-700" 
                                    />
                                ) : (
                                    <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
                                        {user?.name ? user.name.charAt(0) : 'U'}
                                    </div>
                                )}
                                <div className="text-left hidden sm:block">
                                    <div className="text-xs font-semibold text-white leading-tight">{user?.name}</div>
                                    <div className="text-[10px] text-slate-400 capitalize">{user?.role}</div>
                                </div>
                                <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                            </button>

                            {/* Dropdown Menu */}
                            {isProfileDropdownOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-850 rounded-2xl shadow-xl py-2 z-50">
                                    <button 
                                        onClick={() => {
                                            setIsProfileDropdownOpen(false);
                                            setIsEditModalOpen(true);
                                        }}
                                        className="w-full flex items-center space-x-2 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800/80 hover:text-white transition text-left cursor-pointer"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                                        <span>Edit Profile</span>
                                    </button>
                                    <button 
                                        onClick={() => {
                                            setIsProfileDropdownOpen(false);
                                            handleLogout();
                                        }}
                                        className="w-full flex items-center space-x-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-950/20 hover:text-red-300 transition text-left border-t border-slate-800/50 cursor-pointer"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                                        <span>Log Out</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* SCROLLABLE MAIN CONTENT AREA */}
                <main ref={mainRef} className="flex-1 overflow-y-auto no-scrollbar relative">
                    {/* Global background overlay graphic */}
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-5 pointer-events-none mix-blend-screen -z-10"></div>
                    <Outlet context={{ openProfileModal: () => setIsEditModalOpen(true) }} />
                </main>
            </div>

            {/* STUNNING GLASSMORPHIC EDIT PROFILE MODAL */}
            {isEditModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/75 backdrop-blur-md">
                    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl w-full max-w-2xl p-8 relative shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
                        {/* Header */}
                        <div className="flex justify-between items-center pb-4 border-b border-slate-800 mb-6 flex-shrink-0">
                            <h3 className="text-2xl font-bold text-white flex items-center">
                                <svg className="w-6 h-6 text-blue-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                                </svg>
                                Edit Profile details
                            </h3>
                            <button 
                                onClick={() => setIsEditModalOpen(false)}
                                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                            </button>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-900/40 border border-red-500/30 text-red-200 px-4 py-3 rounded-xl mb-4 text-sm flex-shrink-0">
                                {error}
                            </div>
                        )}

                        {/* Scrollable Form Body */}
                        <form onSubmit={handleSaveProfile} className="flex-1 overflow-y-auto min-h-0 pr-2 space-y-6">
                            {/* Profile Photo Upload and Preview */}
                            <div className="flex flex-col items-center sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-6 pb-6 border-b border-slate-800/50">
                                <div className="relative">
                                    {photoPreview ? (
                                        <img 
                                            src={photoPreview} 
                                            alt="Preview" 
                                            className="h-28 w-28 rounded-full object-cover ring-4 ring-blue-500/30 shadow-lg border border-slate-700" 
                                        />
                                    ) : (
                                        <div className="h-28 w-28 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-3xl font-extrabold shadow-lg border border-blue-500/20">
                                            {name ? name.charAt(0) : 'U'}
                                        </div>
                                    )}
                                </div>
                                <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-2">
                                    <h4 className="text-sm font-semibold text-slate-200">Profile Picture</h4>
                                    <p className="text-xs text-slate-400 max-w-xs">Upload a profile photo. JPG, PNG or WEBP formats supported. Max size 5MB.</p>
                                    <label className="bg-blue-600 hover:bg-blue-500 text-white cursor-pointer px-4 py-2 rounded-xl text-xs font-semibold shadow-lg shadow-blue-500/25 border border-blue-500/30 transition-all">
                                        Choose Photo
                                        <input 
                                            type="file" 
                                            accept="image/*" 
                                            onChange={handlePhotoChange} 
                                            className="hidden" 
                                        />
                                    </label>
                                </div>
                            </div>

                            {/* Core User Fields */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Display Name</label>
                                <input 
                                    type="text" 
                                    value={name} 
                                    onChange={(e) => setName(e.target.value)} 
                                    required
                                    className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-sm"
                                    placeholder="Enter your full name"
                                />
                            </div>

                            {/* DOCTOR SPECIFIC FIELDS */}
                            {user?.role === 'doctor' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Specialization</label>
                                        <input 
                                            type="text" 
                                            value={specialization} 
                                            onChange={(e) => setSpecialization(e.target.value)} 
                                            className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-sm"
                                            placeholder="e.g. Cardiologist"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Years of Experience</label>
                                        <input 
                                            type="number" 
                                            value={experienceYears} 
                                            onChange={(e) => setExperienceYears(e.target.value)} 
                                            className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-sm"
                                            placeholder="e.g. 10"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Qualifications</label>
                                        <input 
                                            type="text" 
                                            value={qualification} 
                                            onChange={(e) => setQualification(e.target.value)} 
                                            className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-sm"
                                            placeholder="e.g. MBBS, MD in Cardiology"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Professional Bio</label>
                                        <textarea 
                                            value={bio} 
                                            onChange={(e) => setBio(e.target.value)} 
                                            rows="3"
                                            className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-sm resize-none"
                                            placeholder="Tell patients about your medical background..."
                                        ></textarea>
                                    </div>
                                </div>
                            )}

                            {/* PATIENT SPECIFIC FIELDS */}
                            {user?.role === 'patient' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Phone Number</label>
                                        <input 
                                            type="text" 
                                            value={phone} 
                                            onChange={(e) => setPhone(e.target.value)} 
                                            className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-sm"
                                            placeholder="e.g. +1 555-0199"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Blood Group</label>
                                        <select 
                                            value={bloodGroup} 
                                            onChange={(e) => setBloodGroup(e.target.value)} 
                                            className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-sm"
                                        >
                                            <option value="">Select Blood Group</option>
                                            {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(bg => (
                                                <option key={bg} value={bg}>{bg}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Date of Birth</label>
                                        <input 
                                            type="date" 
                                            value={dateOfBirth} 
                                            onChange={(e) => setDateOfBirth(e.target.value)} 
                                            className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-sm"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Home Address</label>
                                        <input 
                                            type="text" 
                                            value={address} 
                                            onChange={(e) => setAddress(e.target.value)} 
                                            className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-sm"
                                            placeholder="Enter your home or mailing address"
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Submit Buttons */}
                            <div className="flex justify-end space-x-4 pt-6 border-t border-slate-800/50 flex-shrink-0">
                                <button 
                                    type="button" 
                                    onClick={() => setIsEditModalOpen(false)}
                                    disabled={saving}
                                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-5 py-3 rounded-xl text-sm transition-all disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={saving}
                                    className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-3 rounded-xl text-sm shadow-lg shadow-blue-500/25 border border-blue-500/30 transition-all flex items-center disabled:opacity-50"
                                >
                                    {saving ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Saving Changes...
                                        </>
                                    ) : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* STUNNING INFO ABOUT MODAL */}
            {isAboutModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
                    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl w-full max-w-lg p-8 shadow-2xl relative flex flex-col max-h-[90vh] overflow-hidden">
                        <button 
                            onClick={() => setIsAboutModalOpen(false)}
                            className="absolute top-6 right-6 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition z-10"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                        
                        <div className="flex flex-col items-center text-center space-y-4 flex-1 overflow-y-auto no-scrollbar pr-2 pb-2">
                            <div className="h-16 w-16 bg-blue-900/40 text-blue-400 border border-blue-500/20 rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0">
                                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path>
                                </svg>
                            </div>
                            
                            <h3 className="text-2xl font-extrabold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent flex-shrink-0 mt-2">CareSync Portal</h3>
                            <p className="text-xs text-slate-400 font-semibold tracking-wider uppercase flex-shrink-0 mb-2">Version 1.2.0 • Active Developer Build</p>
                            
                            <div className="text-sm text-slate-300 leading-relaxed pt-2">
                                <p className="text-center">
                                    CareSync is a premium Online Health Record Management System designed to bridge the gap between patient care and clinical operations. Seamlessly store, manage, and retrieve clinical records, appointment rosters, prescriptions, and lab workflows with secure, real-time access.
                                </p>
                            </div>

                            <div className="w-full bg-slate-950/40 border border-slate-800 rounded-2xl p-5 text-xs text-slate-400 text-left space-y-3 mt-4 shadow-inner">
                                <h4 className="text-blue-400 font-bold text-sm mb-1 flex items-center border-b border-slate-800 pb-2">
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                    Purpose & Utility
                                </h4>
                                <p className="leading-relaxed">
                                    <strong className="text-slate-300">Why we created this:</strong> To eliminate fragmented medical records and reduce the administrative burden on healthcare professionals by centralizing health data.
                                </p>
                                <p className="leading-relaxed">
                                    <strong className="text-slate-300">How it's useful:</strong> It streamlines daily clinical operations for providers and empowers patients with instant access to their personal health records for better, more informed care.
                                </p>
                            </div>
                            
                            <div className="w-full mt-6 pt-4 border-t border-slate-800/50 flex-shrink-0">
                                <button 
                                    onClick={() => setIsAboutModalOpen(false)}
                                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-xl text-sm transition shadow-lg shadow-blue-500/25 border border-blue-500/30"
                                >
                                    Close Information
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Layout;
