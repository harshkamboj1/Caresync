import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Link } from 'react-router-dom';

const Doctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');

    const specializations = [
        "General Physician", "Dermatologist", "Cardiologist", "Neurologist", "Pediatrician",
        "Orthopedic Surgeon", "Psychiatrist", "Gastroenterologist", "Ophthalmologist",
        "ENT Specialist", "Gynecologist", "Oncologist", "Endocrinologist", "Urologist",
        "Pulmonologist", "Nephrologist", "Rheumatologist", "Allergist/Immunologist",
        "Infectious Disease Specialist", "Plastic Surgeon", "Radiologist"
    ];

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const response = await api.get('/doctors');
                setDoctors(response.data);
            } catch (error) {
                console.error("Failed to fetch doctors", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDoctors();
    }, []);

    const filteredDoctors = filter 
        ? doctors.filter(d => d.specialization === filter)
        : doctors;

    return (
        <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 space-y-4 md:space-y-0">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Doctors</h1>
                        <p className="mt-1 text-sm text-slate-500">Find the right specialist for your needs.</p>
                    </div>
                    <div className="flex items-center space-x-4">
                        <select 
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none text-slate-700 bg-white"
                        >
                            <option value="">All Specializations</option>
                            {specializations.map(spec => (
                                <option key={spec} value={spec}>{spec}</option>
                            ))}
                        </select>
                        <Link to="/dashboard" className="bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                            Back to Dashboard
                        </Link>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-12">Loading doctors...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredDoctors.length > 0 ? (
                            filteredDoctors.map((doctor) => (
                                <div key={doctor.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col hover:shadow-md transition-shadow">
                                    <div className="flex items-center space-x-4 mb-4">
                                        {doctor.profile_photo ? (
                                            <img src={doctor.profile_photo} alt={doctor.user?.name} className="h-16 w-16 rounded-full object-cover border border-slate-200" />
                                        ) : (
                                            <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xl">
                                                {doctor.user?.name ? doctor.user.name.charAt(0) : 'D'}
                                            </div>
                                        )}
                                        <div>
                                            <h3 className="text-lg font-bold text-slate-900">Dr. {doctor.user?.name}</h3>
                                            <p className="text-sm text-blue-600 font-medium">{doctor.specialization || 'General Practitioner'}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-2 mb-6 flex-grow">
                                        <p className="text-sm text-slate-600"><span className="font-semibold text-slate-800">Experience:</span> {doctor.experience_years || 0} years</p>
                                        <p className="text-sm text-slate-600 line-clamp-2">{doctor.bio || 'No bio available.'}</p>
                                    </div>
                                    <Link to={`/doctors/${doctor.id}`} className="w-full text-center bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold py-2 px-4 rounded-xl transition-colors border border-indigo-200 block">
                                        View Profile
                                    </Link>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-full text-center py-12 text-slate-500">
                                No doctors found matching the filter.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Doctors;
