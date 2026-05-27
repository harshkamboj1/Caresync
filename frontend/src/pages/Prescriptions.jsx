import { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { downloadPrescriptionPDF } from '../utils/pdfGenerator';

const Prescriptions = () => {
    const { user } = useContext(AuthContext);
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
        <div className="py-8 px-4 sm:px-6 lg:px-12 w-full">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white">Prescriptions</h1>
                <p className="mt-1 text-sm text-slate-400">Your digital medical prescriptions.</p>
            </div>

            {loading ? (
                <div className="text-center py-12 text-slate-400">Loading prescriptions...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {prescriptions.length > 0 ? (
                        prescriptions.map((presc) => (
                            <div key={presc.id} className="bg-slate-900/80 backdrop-blur-md rounded-2xl shadow-lg border border-slate-800 p-6 flex flex-col hover:border-slate-700 transition-colors">
                                <div className="flex justify-between items-start mb-4 border-b border-slate-800 pb-4">
                                    <div>
                                        <h3 className="text-lg font-bold text-white">
                                            {user?.role === 'patient' 
                                                ? `Dr. ${presc.doctor?.name || 'Practitioner'}` 
                                                : `Patient: ${presc.patient?.name || 'Recipient'}`}
                                        </h3>
                                        <p className="text-sm text-slate-400">Date: {new Date(presc.created_at).toLocaleDateString()}</p>
                                        {presc.diagnosis && (
                                            <p className="text-xs text-blue-400 font-semibold mt-1">Diagnosis: {presc.diagnosis}</p>
                                        )}
                                    </div>
                                    <button 
                                        onClick={() => downloadPrescriptionPDF(
                                            presc,
                                            user?.role === 'patient' ? presc.doctor?.name : user?.name,
                                            user?.role === 'patient' ? user?.name : presc.patient?.name
                                        )}
                                        className="bg-indigo-900/50 text-indigo-400 p-2 rounded-lg cursor-pointer hover:bg-indigo-800/50 border border-indigo-500/20 transition flex items-center justify-center" 
                                        title="Download PDF"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
                                        </svg>
                                    </button>
                                </div>
                                
                                <div className="space-y-4 flex-grow">
                                    <div>
                                        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Medicines</h4>
                                        <p className="text-slate-300">{presc.medicine_details}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Dosage</h4>
                                        <p className="text-slate-300">{presc.dosage}</p>
                                    </div>
                                    {presc.instructions && (
                                        <div>
                                            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Instructions</h4>
                                            <p className="text-slate-400 italic">{presc.instructions}</p>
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
    );
};

export default Prescriptions;
