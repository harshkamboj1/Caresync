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
        profile_photo: ''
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
            <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-indigo-900 to-blue-600 items-center justify-center p-12 overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1551076805-e18690c5e561?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-20 mix-blend-overlay"></div>
                <div className="relative z-10 text-white max-w-lg text-center">
                    <h1 className="text-5xl font-bold mb-6 tracking-tight">Join CareSync</h1>
                    <p className="text-xl text-blue-100 font-light leading-relaxed">Create an account to manage your health records, book appointments, and connect with professionals.</p>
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
                                <option value="admin">Administrator</option>
                            </select>
                        </div>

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
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Profile Photo URL</label>
                                    <input 
                                        type="url" 
                                        name="profile_photo" 
                                        value={userData.profile_photo} 
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all duration-200 bg-white text-slate-900"
                                        placeholder="https://example.com/photo.jpg"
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
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-indigo-600/30 transition-all duration-200 active:scale-[0.98] mt-4"
                        >
                            Create Account
                        </button>
                    </form>

                    <p className="mt-8 text-center text-sm text-slate-600">
                        Already have an account?{' '}
                        <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-500 transition-colors">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
