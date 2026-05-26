import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Link } from 'react-router-dom';

const Doctors = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);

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

    return (
        <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Doctors</h1>
                        <p className="mt-1 text-sm text-slate-500">Find the right specialist for your needs.</p>
                    </div>
                    <Link to="/dashboard" className="bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                        Back to Dashboard
                    </Link>
                </div>

                {loading ? (
                    <div className="text-center py-12">Loading doctors...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {doctors.length > 0 ? (
                            doctors.map((doctor) => (
                                <div key={doctor.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col hover:shadow-md transition-shadow">
                                    <div className="flex items-center space-x-4 mb-4">
                                        <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xl">
                                            {doctor.user?.name ? doctor.user.name.charAt(0) : 'D'}
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-slate-900">Dr. {doctor.user?.name}</h3>
                                            <p className="text-sm text-blue-600 font-medium">{doctor.specialization || 'General Practitioner'}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-2 mb-6 flex-grow">
                                        <p className="text-sm text-slate-600"><span className="font-semibold text-slate-800">Experience:</span> {doctor.experience_years || 0} years</p>
                                        <p className="text-sm text-slate-600"><span className="font-semibold text-slate-800">Consultation Fee:</span> ${doctor.consultation_fee || 'TBD'}</p>
                                    </div>
                                    <button className="w-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold py-2 px-4 rounded-xl transition-colors border border-indigo-200">
                                        Book Appointment
                                    </button>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-full text-center py-12 text-slate-500">
                                No doctors found.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Doctors;
