import { useState, useEffect } from 'react';
import api from '../api/axios';
import { downloadPrescriptionPDF } from '../utils/pdfGenerator';

const MedicalHistory = () => {
    const [patients, setPatients] = useState([]);
    const [selectedPatientId, setSelectedPatientId] = useState('');
    const [historyData, setHistoryData] = useState(null);
    const [loadingPatients, setLoadingPatients] = useState(true);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchPatients = async () => {
            try {
                const response = await api.get('/patients');
                setPatients(response.data);
                if (response.data.length > 0) {
                    setSelectedPatientId(response.data[0].id);
                }
            } catch (error) {
                console.error("Failed to fetch patients", error);
            } finally {
                setLoadingPatients(false);
            }
        };
        fetchPatients();
    }, []);

    useEffect(() => {
        if (!selectedPatientId) return;

        const fetchHistory = async () => {
            setLoadingHistory(true);
            try {
                const response = await api.get(`/patients/${selectedPatientId}/history`);
                setHistoryData(response.data);
            } catch (error) {
                console.error("Failed to fetch patient history", error);
            } finally {
                setLoadingHistory(false);
            }
        };
        fetchHistory();
    }, [selectedPatientId]);

    const filteredPatients = patients.filter(patient => 
        (patient.user?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (patient.user?.email || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="py-8 px-4 sm:px-6 lg:px-12 w-full min-h-full flex flex-col md:flex-row space-y-6 md:space-y-0 md:space-x-6">
            
            {/* LEFT SEARCH & PATIENTS LIST SIDEBAR */}
            <div className="w-full md:w-80 md:max-w-xs bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-3xl p-5 flex flex-col h-full md:max-h-[82vh] overflow-hidden flex-shrink-0">
                <h3 className="text-lg font-bold text-white mb-3 text-left">Browse Patients</h3>
                
                {/* Search Bar */}
                <div className="relative mb-4 flex-shrink-0">
                    <input 
                        type="text"
                        placeholder="Search patient..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-slate-950/60 border border-slate-800 rounded-xl pr-4 py-2.5 pl-10 text-white outline-none focus:border-blue-500 text-xs transition"
                    />
                    <svg className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                </div>

                {/* Patients List */}
                <div className="flex-1 overflow-y-auto pr-1 no-scrollbar flex flex-col gap-2.5">
                    {loadingPatients ? (
                        <div className="text-center py-8 text-slate-500 text-xs">Loading patients...</div>
                    ) : filteredPatients.length > 0 ? (
                        filteredPatients.map(patient => (
                            <button 
                                key={patient.id}
                                onClick={() => setSelectedPatientId(patient.id)}
                                className={`w-full text-left p-3.5 rounded-2xl border transition cursor-pointer flex items-center space-x-3 ${
                                    selectedPatientId === patient.id 
                                        ? 'bg-blue-600/20 border-blue-500/40 text-white shadow-md' 
                                        : 'bg-slate-950/20 border-slate-800/40 text-slate-400 hover:text-white hover:bg-slate-800/30'
                                }`}
                            >
                                {patient.profile_photo ? (
                                    <img src={patient.profile_photo} alt="Avatar" className="w-9 h-9 rounded-full object-cover border border-slate-700 shrink-0" />
                                ) : (
                                    <div className="w-9 h-9 rounded-full bg-blue-600/40 text-blue-400 border border-blue-500/10 flex items-center justify-center font-extrabold text-xs shrink-0">
                                        {patient.user?.name ? patient.user.name.charAt(0) : 'P'}
                                    </div>
                                )}
                                <div className="min-w-0 flex-1">
                                    <h4 className="text-xs font-bold truncate">{patient.user?.name || 'Unknown'}</h4>
                                    <p className="text-[10px] text-slate-500 truncate">{patient.user?.email || 'N/A'}</p>
                                </div>
                            </button>
                        ))
                    ) : (
                        <div className="text-center py-8 text-slate-500 text-xs">No patients found.</div>
                    )}
                </div>
            </div>

            {/* RIGHT COMPREHENSIVE CLINICAL DOSSIER */}
            <div className="flex-1 bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-3xl p-6 md:p-8 flex flex-col h-full md:max-h-[82vh] overflow-hidden min-w-0">
                {loadingHistory ? (
                    <div className="text-center py-20 text-slate-400 flex-1 flex items-center justify-center">
                        Compiling comprehensive medical records...
                    </div>
                ) : historyData ? (
                    <div className="flex-1 flex flex-col min-h-0 space-y-6">
                        
                        {/* 1. Patient Profile Summary Card */}
                        <div className="bg-slate-950/30 border border-slate-850 p-5 rounded-2xl flex-shrink-0 flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6 shadow-inner">
                            {/* Profile Image */}
                            <div className="relative">
                                {historyData.patient.profile_photo ? (
                                    <img 
                                        src={historyData.patient.profile_photo} 
                                        alt="Avatar" 
                                        className="h-20 w-20 rounded-full object-cover border border-slate-700 shadow-md" 
                                    />
                                ) : (
                                    <div className="h-20 w-20 rounded-full bg-blue-600 flex items-center justify-center text-white text-3xl font-extrabold shadow-md">
                                        {historyData.patient.user?.name ? historyData.patient.user.name.charAt(0) : 'P'}
                                    </div>
                                )}
                                <span className="absolute -bottom-1 -right-1 bg-red-950 text-red-400 border border-red-500/25 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider shadow">
                                    {historyData.patient.blood_group || 'N/A'}
                                </span>
                            </div>

                            {/* Medical Information Grid */}
                            <div className="flex-1 text-center sm:text-left min-w-0">
                                <h2 className="text-xl font-bold text-slate-100">{historyData.patient.user?.name}</h2>
                                <p className="text-xs text-slate-500 mb-4">{historyData.patient.user?.email}</p>
                                
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                                    <div>
                                        <span className="text-[10px] text-slate-500 uppercase font-semibold">Phone</span>
                                        <p className="text-slate-300 font-medium truncate mt-0.5">{historyData.patient.phone || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-slate-500 uppercase font-semibold">Date of Birth</span>
                                        <p className="text-slate-300 font-medium truncate mt-0.5">
                                            {historyData.patient.date_of_birth ? new Date(historyData.patient.date_of_birth).toLocaleDateString() : 'N/A'}
                                        </p>
                                    </div>
                                    <div className="col-span-2">
                                        <span className="text-[10px] text-slate-500 uppercase font-semibold">Address</span>
                                        <p className="text-slate-300 font-medium truncate mt-0.5">{historyData.patient.address || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 2. Scrollable Dossier Content */}
                        <div className="flex-1 min-h-0 overflow-y-auto pr-2 no-scrollbar space-y-8 pb-8">
                            
                            {/* Visits Timeline */}
                            <div>
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Patient Visit Timeline</h3>
                                
                                {historyData.appointments.length > 0 ? (
                                    <div className="relative border-l border-slate-800 pl-6 ml-3 space-y-8">
                                        {historyData.appointments.map((apt, index) => {
                                            // Find if there is an associated prescription for this appointment
                                            const prescription = historyData.prescriptions.find(p => p.appointment_id === apt.id);
                                            // Find if there is an associated lab report for this patient on this day (approximate match or test link)
                                            const isRecentReport = index === 0 && historyData.lab_reports.length > 0;

                                            return (
                                                <div key={apt.id} className="relative">
                                                    {/* Timeline node dot */}
                                                    <span className={`absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-slate-900/90 ${
                                                        apt.status === 'completed' ? 'bg-indigo-500' :
                                                        apt.status === 'approved' ? 'bg-emerald-500' :
                                                        apt.status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'
                                                    }`}></span>

                                                    {/* Appointment Summary Box */}
                                                    <div className="bg-slate-950/20 border border-slate-850/60 rounded-2xl p-5 hover:border-slate-800 transition">
                                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-3.5 pb-2 border-b border-slate-850/40">
                                                            <div className="text-xs font-semibold text-slate-300">
                                                                {new Date(apt.appointment_date).toLocaleString(undefined, { 
                                                                    dateStyle: 'medium', 
                                                                    timeStyle: 'short' 
                                                                })}
                                                            </div>
                                                            <span className={`px-2.5 py-0.5 inline-flex text-[9px] leading-5 font-bold rounded-lg border uppercase w-fit mt-1 sm:mt-0 ${
                                                                apt.status === 'approved' ? 'bg-emerald-900/30 text-emerald-400 border-emerald-500/20' :
                                                                apt.status === 'pending' ? 'bg-yellow-900/30 text-yellow-400 border-yellow-500/20' :
                                                                apt.status === 'completed' ? 'bg-indigo-900/30 text-indigo-400 border-indigo-500/20' :
                                                                'bg-red-900/30 text-red-400 border-red-500/20'
                                                            }`}>
                                                                {apt.status}
                                                            </span>
                                                        </div>

                                                        <p className="text-xs text-slate-400 leading-relaxed mb-3">
                                                            <span className="font-semibold text-slate-300">Reason for Visit:</span> {apt.reason || 'General clinical review.'}
                                                        </p>
                                                        <p className="text-[10px] text-slate-500">
                                                            Attending Physician: <span className="font-bold text-slate-400">{apt.doctor?.name}</span>
                                                        </p>

                                                        {/* NESTED PRESCRIPTION RECORD */}
                                                        {prescription && (
                                                            <div className="mt-4 p-4 bg-blue-950/15 border border-blue-900/25 rounded-xl space-y-3">
                                                                <div className="flex items-center justify-between">
                                                                    <div className="flex items-center space-x-1.5">
                                                                        <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                                                                        <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">Prescribed Treatment Plan</span>
                                                                    </div>
                                                                    <button 
                                                                        onClick={() => downloadPrescriptionPDF(
                                                                            prescription,
                                                                            apt.doctor?.name,
                                                                            historyData.patient.user?.name
                                                                        )}
                                                                        className="text-[10px] font-semibold text-blue-400 hover:text-blue-300 flex items-center bg-blue-900/20 border border-blue-500/10 px-2.5 py-1 rounded-lg hover:bg-blue-900/40 transition cursor-pointer"
                                                                    >
                                                                        <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                                                                        Download Prescription
                                                                    </button>
                                                                </div>
                                                                <div className="text-xs space-y-1 bg-slate-950/20 p-3 rounded-lg border border-slate-900/40 leading-relaxed">
                                                                    <p className="text-slate-300"><span className="font-semibold text-slate-400">Diagnosis:</span> {prescription.diagnosis || 'Unspecified'}</p>
                                                                    <p className="text-slate-300 mt-1"><span className="font-semibold text-slate-400">Medicines:</span> {prescription.medicine_details}</p>
                                                                    <p className="text-slate-300"><span className="font-semibold text-slate-400">Dosage:</span> {prescription.dosage}</p>
                                                                    {prescription.instructions && (
                                                                        <p className="text-slate-400 text-[11px] mt-1 italic border-t border-slate-900/30 pt-1">
                                                                            Note: {prescription.instructions}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* NESTED LAB REPORT RECORD */}
                                                        {isRecentReport && (
                                                            <div className="mt-4 p-4 bg-emerald-950/15 border border-emerald-900/25 rounded-xl space-y-3">
                                                                <div className="flex items-center space-x-1.5">
                                                                    <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
                                                                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Associated Laboratory Results</span>
                                                                </div>
                                                                {historyData.lab_reports.map(report => (
                                                                    <div key={report.id} className="text-xs bg-slate-950/20 p-3 rounded-lg border border-slate-900/40 leading-relaxed">
                                                                        <div className="flex items-center justify-between mb-1">
                                                                            <span className="font-bold text-slate-200">{report.test_name}</span>
                                                                            <span className="text-[9px] text-slate-500">
                                                                                Conducted: {new Date(report.date_conducted).toLocaleDateString()}
                                                                            </span>
                                                                        </div>
                                                                        <p className="text-slate-300 text-[11px] leading-relaxed mt-1">
                                                                            <span className="font-semibold text-slate-400">Findings:</span> {report.result}
                                                                        </p>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}

                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-slate-500 text-xs">No clinical visits recorded on this portal.</div>
                                )}
                            </div>

                        </div>

                    </div>
                ) : (
                    <div className="text-center py-20 text-slate-500 flex-1 flex flex-col items-center justify-center">
                        <svg className="w-16 h-16 text-slate-700 mb-4 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                        <h3 className="text-base font-bold text-slate-400">Select a Patient</h3>
                        <p className="text-xs text-slate-600 max-w-xs mt-1">Choose a patient from the left panel to browse their complete clinical timeline and dossier.</p>
                    </div>
                )}
            </div>

        </div>
    );
};

export default MedicalHistory;
