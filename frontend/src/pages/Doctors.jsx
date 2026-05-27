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
        <div className="py-8 px-4 sm:px-6 lg:px-12 w-full">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 space-y-4 md:space-y-0">
                <div>
                    <h1 className="text-3xl font-bold text-white">Doctors</h1>
                    <p className="mt-1 text-sm text-slate-400">Find the right specialist for your needs.</p>
                </div>
                <div className="flex items-center space-x-4">
                    <select 
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="px-4 py-2 rounded-lg border border-slate-700 focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none text-white bg-slate-800"
                    >
                        <option value="">All Specializations</option>
                        {specializations.map(spec => (
                            <option key={spec} value={spec}>{spec}</option>
                        ))}
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-12 text-slate-400">Loading doctors...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredDoctors.length > 0 ? (
                        filteredDoctors.map((doctor) => (
                            <div key={doctor.id} className="bg-slate-900/80 backdrop-blur-md rounded-2xl shadow-lg border border-slate-800 p-6 flex flex-col hover:border-blue-500/50 transition-colors">
                                <div className="flex items-center space-x-4 mb-4">
                                    {doctor.profile_photo ? (
                                        <img src={doctor.profile_photo} alt={doctor.user?.name} className="h-16 w-16 rounded-full object-cover border border-slate-700" />
                                    ) : (
                                        <div className="h-16 w-16 rounded-full bg-blue-900/50 flex items-center justify-center text-blue-400 font-bold text-xl">
                                            {doctor.user?.name ? doctor.user.name.charAt(0) : 'D'}
                                        </div>
                                    )}
                                    <div>
                                        <h3 className="text-lg font-bold text-white">Dr. {doctor.user?.name}</h3>
                                        <p className="text-sm text-blue-400 font-medium">{doctor.specialization || 'General Practitioner'}</p>
                                    </div>
                                </div>
                                <div className="space-y-2 mb-6 flex-grow">
                                    <p className="text-sm text-slate-400"><span className="font-semibold text-slate-300">Experience:</span> {doctor.experience_years || 0} years</p>
                                    <p className="text-sm text-slate-400 line-clamp-2">{doctor.bio || 'No bio available.'}</p>
                                </div>
                                <Link to={`/doctors/${doctor.id}`} className="w-full text-center bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white font-semibold py-2 px-4 rounded-xl transition-all border border-blue-500/20 hover:border-transparent block">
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
    );
};

export default Doctors;
