import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Register = () => {
    const { register } = useContext(AuthContext);
    const [userData, setUserData] = useState({ 
        name: '', 
        email: '', 
        password: '',
        role: 'patient',
        specialization: '',
        experience_years: '',
        bio: '',
        qualification: '',
        phone: '',
        blood_group: ''
    });

    const specializations = [
        "General Physician", "Dermatologist", "Cardiologist", "Neurologist", "Pediatrician",
        "Orthopedic Surgeon", "Psychiatrist", "Gastroenterologist", "Ophthalmologist",
        "ENT Specialist", "Gynecologist", "Oncologist", "Endocrinologist", "Urologist",
        "Pulmonologist", "Nephrologist", "Rheumatologist", "Allergist/Immunologist",
        "Infectious Disease Specialist", "Plastic Surgeon", "Radiologist"
    ];
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setUserData({ ...userData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await register(userData);
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        }
    };

    return (
        <div className="flex min-h-screen bg-white">
            {/* Left side panel */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-slate-950 items-center justify-center p-12 overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-30"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/80 to-transparent"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/50 to-transparent"></div>
                <div className="relative z-10 text-white max-w-2xl text-center">
                    <div className="mb-8 inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-400/20 to-teal-500/20 backdrop-blur-xl border border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                        <svg className="w-10 h-10 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                    </div>
                    <h1 className="text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight leading-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300">
                        Healing Hands.<br/>Digital Minds.
                    </h1>
                    <p className="text-lg lg:text-xl text-slate-300 font-light leading-relaxed mb-8">
                        Welcome to <span className="font-semibold text-emerald-400">MedConnect</span>, the premier ecosystem dedicated to modernizing healthcare. We bridge the gap between exceptional medical professionals and patients in need, providing a secure, seamless, and intelligent digital platform for managing health records and appointments.
                    </p>
                    
                    <div className="flex items-center justify-center space-x-6 text-sm text-slate-400 font-medium">
                        <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 shadow-[0_0_10px_rgba(16,185,129,0.8)]"></span> Secure</div>
                        <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-teal-500 mr-2 shadow-[0_0_10px_rgba(20,184,166,0.8)]"></span> Fast</div>
                        <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-cyan-500 mr-2 shadow-[0_0_10px_rgba(6,182,212,0.8)]"></span> Reliable</div>
                    </div>
                </div>
            </div>

            {/* Right side form */}
            <div className="flex flex-col justify-center items-center w-full lg:w-1/2 p-8 sm:p-12 lg:p-24 bg-slate-50">
                <div className="w-full max-w-md bg-white p-10 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100">
                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Create an account</h2>
                        <p className="text-slate-500 mt-2">Get started by filling out the information below.</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50/50 border border-red-100 text-red-600 rounded-xl text-sm font-medium">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
                            <input 
                                type="text" 
                                name="name" 
                                value={userData.name} 
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200 bg-slate-50 focus:bg-white text-slate-900"
                                placeholder="John Doe"
                                required 
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
                            <input 
                                type="email" 
                                name="email" 
                                value={userData.email} 
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200 bg-slate-50 focus:bg-white text-slate-900"
                                placeholder="Enter your email"
                                required 
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
                            <input 
                                type="password" 
                                name="password" 
                                value={userData.password} 
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200 bg-slate-50 focus:bg-white text-slate-900"
                                placeholder="Min. 8 characters"
                                required 
                                minLength="8"
                            />
                        </div>

                        {/* Note: In a real system, patients might register themselves, but doctors/nurses are usually created by admins. 
                            For the sake of this project and testing, we let user choose role. */}
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Register As</label>
                            <select 
                                name="role" 
                                value={userData.role}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200 bg-slate-50 focus:bg-white text-slate-900 appearance-none"
                            >
                                <option value="patient">Patient</option>
                                <option value="doctor">Doctor</option>
                                <option value="nurse">Nurse</option>
                            </select>
                        </div>

                        {userData.role === 'patient' && (
                            <div className="space-y-5 p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Phone Number</label>
                                    <input 
                                        type="text" 
                                        name="phone" 
                                        value={userData.phone} 
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200 bg-white text-slate-900"
                                        placeholder="e.g. +1 555-0199"
                                        required={userData.role === 'patient'}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Blood Group</label>
                                    <select 
                                        name="blood_group" 
                                        value={userData.blood_group}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200 bg-white text-slate-900 appearance-none"
                                        required={userData.role === 'patient'}
                                    >
                                        <option value="" disabled>Select Blood Group</option>
                                        {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(bg => (
                                            <option key={bg} value={bg}>{bg}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        )}

                        {userData.role === 'doctor' && (
                            <div className="space-y-5 p-4 bg-blue-50/50 border border-blue-100 rounded-xl">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Specialization</label>
                                    <select 
                                        name="specialization" 
                                        value={userData.specialization}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200 bg-white text-slate-900 appearance-none"
                                        required={userData.role === 'doctor'}
                                    >
                                        <option value="" disabled>Select Specialization</option>
                                        {specializations.map(spec => (
                                            <option key={spec} value={spec}>{spec}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Experience (Years)</label>
                                    <input 
                                        type="number" 
                                        name="experience_years" 
                                        value={userData.experience_years} 
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200 bg-white text-slate-900"
                                        placeholder="e.g. 5"
                                        min="0"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Qualification</label>
                                    <input 
                                        type="text" 
                                        name="qualification" 
                                        value={userData.qualification} 
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200 bg-white text-slate-900"
                                        placeholder="e.g. MBBS, MD"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Professional Bio</label>
                                    <textarea 
                                        name="bio" 
                                        value={userData.bio} 
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200 bg-white text-slate-900 resize-none h-24"
                                        placeholder="Tell patients about your expertise..."
                                    ></textarea>
                                </div>
                            </div>
                        )}

                        <button 
                            type="submit" 
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-emerald-600/30 transition-all duration-200 active:scale-[0.98] mt-4"
                        >
                            Create Account
                        </button>
                    </form>

                    <p className="mt-8 text-center text-sm text-slate-600">
                        Already have an account?{' '}
                        <Link to="/login" className="font-semibold text-emerald-600 hover:text-emerald-500 transition-colors">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
