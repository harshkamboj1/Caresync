import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Link } from 'react-router-dom';

const Prescriptions = () => {
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPrescriptions = async () => {
            try {
                const response = await api.get('/prescriptions');
                setPrescriptions(response.data);
            } catch (error) {
                console.error("Failed to fetch prescriptions", error);
            } finally {
                setLoading(false);
            }
        };
        fetchPrescriptions();
    }, []);

    return (
        <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Prescriptions</h1>
                        <p className="mt-1 text-sm text-slate-500">Your digital medical prescriptions.</p>
                    </div>
                    <Link to="/dashboard" className="bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                        Back to Dashboard
                    </Link>
                </div>

                {loading ? (
                    <div className="text-center py-12">Loading prescriptions...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {prescriptions.length > 0 ? (
                            prescriptions.map((presc) => (
                                <div key={presc.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col hover:shadow-md transition-shadow">
                                    <div className="flex justify-between items-start mb-4 border-b border-slate-100 pb-4">
                                        <div>
                                            <h3 className="text-lg font-bold text-slate-900">Dr. {presc.doctor?.name}</h3>
                                            <p className="text-sm text-slate-500">Date: {new Date(presc.created_at).toLocaleDateString()}</p>
                                        </div>
                                        <div className="bg-indigo-100 text-indigo-600 p-2 rounded-lg cursor-pointer hover:bg-indigo-200 transition" title="Download">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-4 flex-grow">
                                        <div>
                                            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Medicines</h4>
                                            <p className="text-slate-800">{presc.medicine_details}</p>
                                        </div>
                                        <div>
                                            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Dosage</h4>
                                            <p className="text-slate-800">{presc.dosage}</p>
                                        </div>
                                        {presc.instructions && (
                                            <div>
                                                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Instructions</h4>
                                                <p className="text-slate-600 italic">{presc.instructions}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-full text-center py-12 text-slate-500">
                                No prescriptions found.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
export default Prescriptions;
