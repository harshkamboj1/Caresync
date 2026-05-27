import { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { downloadPrescriptionPDF } from '../utils/pdfGenerator';

const Appointments = () => {
    const { user } = useContext(AuthContext);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    // Prescription drafting modal states
    const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false);
    const [activeAppointment, setActiveAppointment] = useState(null);
    const [savingPrescription, setSavingPrescription] = useState(false);

    // Review modal states
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '', is_anonymous: false });
    const [reviewMessage, setReviewMessage] = useState({ text: '', type: '' });

    // Form inputs
    const [diagnosis, setDiagnosis] = useState('');
    const [medicineDetails, setMedicineDetails] = useState('');
    const [dosage, setDosage] = useState('');
    const [instructions, setInstructions] = useState('');

    useEffect(() => {
        const fetchAppointments = async () => {
            try {
                const response = await api.get('/appointments');
                setAppointments(response.data);
            } catch (error) {
                console.error("Failed to fetch appointments", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAppointments();
    }, []);

    const handleUpdateStatus = async (id, status) => {
        try {
            await api.put(`/appointments/${id}`, { status });
            setAppointments(appointments.map(apt => apt.id === id ? { ...apt, status } : apt));
        } catch (error) {
            console.error("Failed to update status", error);
        }
    };

    const handlePrescribeAndApprove = async (e) => {
        e.preventDefault();
        setSavingPrescription(true);
        try {
            // 1. Update appointment status to 'approved'
            await api.put(`/appointments/${activeAppointment.id}`, { status: 'approved' });

            // 2. Save the prescription in backend
            const response = await api.post('/prescriptions', {
                appointment_id: activeAppointment.id,
                patient_id: activeAppointment.patient_id,
                medicine_details: medicineDetails,
                dosage: dosage,
                instructions: instructions,
                diagnosis: diagnosis
            });

            // 3. Update locally
            setAppointments(appointments.map(apt => 
                apt.id === activeAppointment.id 
                ? { ...apt, status: 'approved', prescription: response.data } 
                : apt
            ));

            // Close and reset
            setIsPrescriptionModalOpen(false);
            setDiagnosis('');
            setMedicineDetails('');
            setDosage('');
            setInstructions('');
        } catch (error) {
            console.error("Prescription creation failed", error);
        } finally {
            setSavingPrescription(false);
        }
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        setReviewMessage({ text: '', type: '' });
        try {
            await api.post('/reviews', {
                doctor_id: activeAppointment.doctor_id,
                ...reviewForm
            });
            setReviewMessage({ text: 'Review submitted successfully!', type: 'success' });
            setTimeout(() => {
                setIsReviewModalOpen(false);
                setReviewMessage({ text: '', type: '' });
                setReviewForm({ rating: 5, comment: '', is_anonymous: false });
            }, 1500);
        } catch (error) {
            setReviewMessage({ text: 'Failed to submit review', type: 'error' });
        }
    };

    return (
        <div className="py-8 px-4 sm:px-6 lg:px-12 w-full">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white">Appointments</h1>
                <p className="mt-1 text-sm text-slate-400">Manage your upcoming and past appointments.</p>
            </div>

            {loading ? (
                <div className="text-center py-12 text-slate-400">Loading appointments...</div>
            ) : (
                <div className="bg-slate-900/80 backdrop-blur-md shadow-lg border border-slate-800 rounded-xl overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-800">
                        <thead className="bg-slate-800/50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                    {user?.role === 'patient' ? 'Doctor' : 'Patient'}
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Reason</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-slate-900/50 divide-y divide-slate-800">
                            {appointments.length > 0 ? (
                                appointments.map((apt) => (
                                    <tr key={apt.id} className="hover:bg-slate-800/50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-200 font-medium">
                                            {new Date(apt.appointment_date).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400 font-medium">
                                            {user?.role === 'patient' ? apt.doctor?.name : apt.patient?.name}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-400 max-w-[200px] sm:max-w-xs truncate" title={apt.reason || 'N/A'}>
                                            {apt.reason || 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {user?.role === 'doctor' && apt.status === 'pending' ? (
                                                <div className="flex space-x-2">
                                                    <button 
                                                        onClick={() => {
                                                            setActiveAppointment(apt);
                                                            setIsPrescriptionModalOpen(true);
                                                        }} 
                                                        className="text-xs font-semibold bg-emerald-900/50 text-emerald-400 border border-emerald-500/20 px-3.5 py-1.5 rounded-lg hover:bg-emerald-800/50 transition-colors cursor-pointer"
                                                    >
                                                        Accept & Prescribe
                                                    </button>
                                                    <button 
                                                        onClick={() => handleUpdateStatus(apt.id, 'cancelled')} 
                                                        className="text-xs font-semibold bg-red-900/50 text-red-400 border border-red-500/20 px-3.5 py-1.5 rounded-lg hover:bg-red-800/50 transition-colors cursor-pointer"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="flex items-center space-x-2">
                                                    {apt.status === 'approved' ? (
                                                        <>
                                                            <span className="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-lg bg-emerald-900/30 text-emerald-400 border border-emerald-500/20">
                                                                Approved
                                                            </span>
                                                            {apt.prescription ? (
                                                                <button 
                                                                    onClick={() => downloadPrescriptionPDF(
                                                                        apt.prescription,
                                                                        apt.doctor?.name || user?.name,
                                                                        apt.patient?.name
                                                                    )}
                                                                    title="Download Prescription PDF"
                                                                    className="text-blue-400 hover:text-blue-300 p-1.5 bg-blue-900/20 rounded-lg border border-blue-500/10 hover:bg-blue-900/40 transition-colors cursor-pointer flex items-center"
                                                                >
                                                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
                                                                    </svg>
                                                                    Prescription PDF
                                                                </button>
                                                            ) : (
                                                                user?.role === 'doctor' && (
                                                                    <button 
                                                                        onClick={() => {
                                                                            setActiveAppointment(apt);
                                                                            setIsPrescriptionModalOpen(true);
                                                                        }} 
                                                                        className="text-xs font-semibold bg-blue-900/50 text-blue-400 border border-blue-500/20 px-3.5 py-1.5 rounded-lg hover:bg-blue-800/50 transition-colors cursor-pointer flex items-center"
                                                                    >
                                                                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                                                                        Write Prescription
                                                                    </button>
                                                                )
                                                            )}
                                                            {user?.role === 'patient' && (
                                                                <button 
                                                                    onClick={() => {
                                                                        setActiveAppointment(apt);
                                                                        setIsReviewModalOpen(true);
                                                                    }}
                                                                    className="text-purple-400 hover:text-purple-300 p-1.5 bg-purple-900/20 rounded-lg border border-purple-500/10 hover:bg-purple-900/40 transition-colors cursor-pointer flex items-center ml-2"
                                                                >
                                                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path></svg>
                                                                    Review
                                                                </button>
                                                            )}
                                                        </>
                                                    ) : (
                                                        <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-lg border ${
                                                            apt.status === 'pending' ? 'bg-yellow-900/30 text-yellow-400 border-yellow-500/20' :
                                                            apt.status === 'cancelled' ? 'bg-red-900/30 text-red-400 border-red-500/20' :
                                                            'bg-slate-800 text-slate-400 border-slate-700'
                                                        }`}>
                                                            {apt.status}
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="px-6 py-8 text-center text-slate-500">
                                        No appointments found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* DRAFT PRESCRIPTION & APPROVE MODAL */}
            {isPrescriptionModalOpen && activeAppointment && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/75 backdrop-blur-md">
                    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl w-full max-w-xl p-8 shadow-2xl relative flex flex-col max-h-[90vh] overflow-hidden">
                        <button 
                            onClick={() => setIsPrescriptionModalOpen(false)}
                            className="absolute top-6 right-6 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition z-10"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>

                        <div className="mb-6 flex-shrink-0">
                            <h3 className="text-2xl font-bold text-white">Create Digital Prescription</h3>
                            <p className="text-sm text-slate-400 mt-1">Approve appointment and draft treatment plan for patient <span className="font-semibold text-slate-200">{activeAppointment.patient?.name}</span>.</p>
                        </div>

                        <form onSubmit={handlePrescribeAndApprove} className="flex-1 overflow-y-auto min-h-0 pr-2 space-y-5">
                            <div>
                                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Clinical Diagnosis</label>
                                <input 
                                    type="text"
                                    value={diagnosis}
                                    onChange={(e) => setDiagnosis(e.target.value)}
                                    required
                                    className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-sm"
                                    placeholder="Enter primary medical diagnosis"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Medicine Details</label>
                                <textarea 
                                    value={medicineDetails}
                                    onChange={(e) => setMedicineDetails(e.target.value)}
                                    required
                                    rows="3"
                                    className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-sm resize-none"
                                    placeholder="e.g. Paracetamol 650mg, Amoxicillin 500mg"
                                ></textarea>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Dosage Instructions</label>
                                <input 
                                    type="text"
                                    value={dosage}
                                    onChange={(e) => setDosage(e.target.value)}
                                    required
                                    className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-sm"
                                    placeholder="e.g. Twice daily after meals"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Special Recommendations & Advice</label>
                                <textarea 
                                    value={instructions}
                                    onChange={(e) => setInstructions(e.target.value)}
                                    rows="2"
                                    className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-sm resize-none"
                                    placeholder="e.g. Drink plenty of water and rest for 3 days"
                                ></textarea>
                            </div>

                            <div className="flex justify-end space-x-4 pt-4 border-t border-slate-800/50">
                                <button 
                                    type="button" 
                                    onClick={() => setIsPrescriptionModalOpen(false)}
                                    disabled={savingPrescription}
                                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-5 py-2.5 rounded-xl text-sm transition"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={savingPrescription}
                                    className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-2.5 rounded-xl text-sm shadow-lg shadow-blue-500/25 border border-blue-500/30 transition flex items-center"
                                >
                                    {savingPrescription ? "Approving & Prescribing..." : "Approve & Prescribe"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* LEAVE A REVIEW MODAL */}
            {isReviewModalOpen && activeAppointment && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/75 backdrop-blur-md">
                    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl w-full max-w-md p-8 shadow-2xl relative flex flex-col">
                        <button 
                            onClick={() => {
                                setIsReviewModalOpen(false);
                                setReviewMessage({ text: '', type: '' });
                            }}
                            className="absolute top-6 right-6 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition z-10"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>

                        <div className="mb-6 flex-shrink-0">
                            <h3 className="text-2xl font-bold text-white">Rate your visit</h3>
                            <p className="text-sm text-slate-400 mt-1">Leave a review for Dr. <span className="font-semibold text-slate-200">{activeAppointment.doctor?.name}</span>.</p>
                        </div>
                        
                        {reviewMessage.text && (
                            <div className={`p-3 rounded-lg mb-4 text-sm border ${reviewMessage.type === 'error' ? 'bg-red-900/20 text-red-400 border-red-500/20' : 'bg-green-900/20 text-green-400 border-green-500/20'}`}>
                                {reviewMessage.text}
                            </div>
                        )}

                        <form onSubmit={handleReviewSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-400 mb-2">Rating</label>
                                <select 
                                    value={reviewForm.rating}
                                    onChange={(e) => setReviewForm({...reviewForm, rating: parseInt(e.target.value)})}
                                    className="w-full px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 outline-none"
                                >
                                    {[5,4,3,2,1].map(num => <option key={num} value={num}>{num} Stars</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-400 mb-2">Comment</label>
                                <textarea 
                                    value={reviewForm.comment}
                                    onChange={(e) => setReviewForm({...reviewForm, comment: e.target.value})}
                                    className="w-full px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 outline-none h-24 resize-none"
                                    placeholder="Share your experience..."
                                    required
                                ></textarea>
                            </div>
                            <div className="flex items-center space-x-2 pb-2">
                                <input 
                                    type="checkbox" 
                                    id="anon"
                                    checked={reviewForm.is_anonymous}
                                    onChange={(e) => setReviewForm({...reviewForm, is_anonymous: e.target.checked})}
                                    className="rounded border-slate-600 bg-slate-700 text-purple-500 focus:ring-purple-500/50"
                                />
                                <label htmlFor="anon" className="text-sm text-slate-400">Post anonymously</label>
                            </div>
                            <button type="submit" className="w-full bg-purple-600 hover:bg-purple-500 text-white font-semibold py-2.5 px-6 rounded-xl shadow-lg shadow-purple-500/25 border border-purple-500/30 transition-all flex items-center justify-center">
                                Submit Review
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Appointments;
