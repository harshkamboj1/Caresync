import { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { downloadLabReportPDF } from '../utils/pdfGenerator';

const LabReports = () => {
    const { user } = useContext(AuthContext);
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    // Upload Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]); // For patients to select a doctor
    const [formData, setFormData] = useState({
        test_name: '',
        result: '',
        patient_id: '',
        doctor_id: '',
        report_file: null
    });
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchReports();
        if (user?.role === 'doctor') {
            fetchPatients();
        }
        if (user?.role === 'patient') {
            fetchDoctors();
        }
    }, [user]);

    const fetchReports = async () => {
        try {
            const response = await api.get('/lab-reports');
            setReports(response.data);
        } catch (error) {
            console.error("Failed to fetch lab reports", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchPatients = async () => {
        try {
            const response = await api.get('/patients');
            setPatients(response.data);
        } catch (error) {
            console.error("Failed to fetch patients", error);
        }
    };

    const fetchDoctors = async () => {
        try {
            const response = await api.get('/doctors');
            setDoctors(response.data);
        } catch (error) {
            console.error("Failed to fetch doctors", error);
        }
    };

    const handleFileChange = (e) => {
        setFormData({ ...formData, report_file: e.target.files[0] });
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        setUploading(true);

        const data = new FormData();
        data.append('test_name', formData.test_name);
        data.append('result', formData.result);
        if (formData.report_file) {
            data.append('report_file', formData.report_file);
        }

        if (user.role === 'patient') {
            data.append('patient_id', user.id);
            if (formData.doctor_id) {
                data.append('doctor_id', formData.doctor_id);
            }
        } else {
            data.append('patient_id', formData.patient_id);
        }

        try {
            await api.post('/lab-reports', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setIsModalOpen(false);
            setFormData({ test_name: '', result: '', patient_id: '', doctor_id: '', report_file: null });
            fetchReports();
        } catch (error) {
            console.error("Upload failed", error);
            alert("Upload failed. Please ensure the file is an image or PDF under 5MB.");
        } finally {
            setUploading(false);
        }
    };

    const getFileUrl = (path) => {
        if (!path) return null;
        const baseUrl = import.meta.env.VITE_API_BASE_URL ? import.meta.env.VITE_API_BASE_URL.replace('/api', '') : 'http://localhost:8000';
        return `${baseUrl}/storage/${path}`;
    };

    return (
        <div className="py-8 px-6 lg:px-12 w-full min-h-full">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10">
                <div>
                    <h1 className="text-3xl font-extrabold text-white tracking-tight">Laboratory Reports</h1>
                    <p className="mt-2 text-sm text-slate-400">Access and manage your test results and lab documentation.</p>
                </div>
                {(user?.role === 'patient' || user?.role === 'doctor') && (
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="mt-4 md:mt-0 flex items-center px-5 py-2.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 font-semibold rounded-xl transition-all shadow-[0_0_15px_rgba(6,182,212,0.15)] hover:shadow-[0_0_25px_rgba(6,182,212,0.25)] cursor-pointer"
                    >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                        Upload Report
                    </button>
                )}
            </div>

            {loading ? (
                <div className="text-center py-12 text-slate-400 animate-pulse">Loading reports...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {reports.length > 0 ? (
                        reports.map((report) => (
                            <div key={report.id} className="bg-white/[0.03] backdrop-blur-xl rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/5 p-6 flex flex-col group hover:border-cyan-500/30 hover:bg-white/[0.05] transition-all duration-300 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl group-hover:bg-cyan-500/10 transition-colors pointer-events-none"></div>
                                <div className="flex items-start justify-between mb-4 relative z-10">
                                    <div className="flex items-center space-x-4">
                                        <div className="h-12 w-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 group-hover:bg-cyan-500/10 group-hover:text-cyan-400 transition-colors">
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-white group-hover:text-blue-50 transition-colors">{report.test_name}</h3>
                                            <p className="text-xs text-slate-400 mt-1">
                                                {new Date(report.date_conducted).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    {user?.role === 'doctor' && report.patient && (
                                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                                            Patient: {report.patient.name}
                                        </span>
                                    )}
                                </div>
                                <div className="text-sm text-slate-300 mb-6 bg-slate-900/50 p-4 rounded-xl border border-slate-800/50 relative z-10 flex-1">
                                    {report.result || 'No additional notes provided.'}
                                </div>
                                <div className="flex items-center space-x-3 mt-auto relative z-10 border-t border-white/5 pt-4">
                                    {report.file_path && (
                                        <a 
                                            href={getFileUrl(report.file_path)} 
                                            target="_blank" 
                                            rel="noreferrer"
                                            className="flex-1 flex justify-center items-center px-4 py-2 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 border border-indigo-500/20 rounded-lg text-sm font-semibold transition-all cursor-pointer"
                                        >
                                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                                            View File
                                        </a>
                                    )}
                                    <button 
                                        onClick={() => downloadLabReportPDF(report, user?.name)}
                                        className="flex-1 flex justify-center items-center px-4 py-2 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 border border-white/10 rounded-lg text-sm font-semibold transition-all cursor-pointer"
                                    >
                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                                        Summary PDF
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-1 md:col-span-2 text-center py-16 bg-white/[0.02] border border-white/5 rounded-2xl backdrop-blur-sm">
                            <svg className="w-12 h-12 text-slate-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                            <p className="text-slate-400 font-medium">No lab reports found.</p>
                            <p className="text-slate-500 text-sm mt-1">Upload a report to see it listed here.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Upload Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#0B1120]/80 backdrop-blur-xl">
                    <div className="bg-[#0f172a] w-full max-w-md rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden relative">
                        {/* Header */}
                        <div className="px-6 py-5 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
                            <h3 className="text-xl font-bold text-white flex items-center">
                                <svg className="w-5 h-5 mr-2 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                                Upload Report
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                            </button>
                        </div>

                        {/* Body */}
                        <form onSubmit={handleUpload} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
                            {user?.role === 'doctor' && (
                                <div>
                                    <label className="block text-sm font-semibold text-slate-300 mb-2">Select Patient <span className="text-red-400">*</span></label>
                                    <select
                                        required
                                        className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-colors"
                                        value={formData.patient_id}
                                        onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                                    >
                                        <option value="">-- Select a patient --</option>
                                        {patients.map(p => (
                                            <option key={p.id} value={p.user_id}>{p.user?.name} (ID: {p.id})</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {user?.role === 'patient' && (
                                <div>
                                    <label className="block text-sm font-semibold text-slate-300 mb-2">Share with Doctor (Optional)</label>
                                    <select
                                        className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-colors"
                                        value={formData.doctor_id}
                                        onChange={(e) => setFormData({ ...formData, doctor_id: e.target.value })}
                                    >
                                        <option value="">-- Do not share --</option>
                                        {doctors.map(d => (
                                            <option key={d.id} value={d.user_id}>
                                                {d.user?.name?.startsWith('Dr.') || d.user?.name?.startsWith('Dr ') ? d.user?.name : `Dr. ${d.user?.name}`} ({d.specialization})
                                            </option>
                                        ))}
                                    </select>
                                    <p className="text-xs text-slate-500 mt-1">If selected, this doctor will be notified about the uploaded report.</p>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-semibold text-slate-300 mb-2">Test Name <span className="text-red-400">*</span></label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Complete Blood Count"
                                    className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-colors placeholder:text-slate-600"
                                    value={formData.test_name}
                                    onChange={(e) => setFormData({ ...formData, test_name: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-300 mb-2">Upload File (PDF/Image)</label>
                                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-white/10 border-dashed rounded-xl hover:border-cyan-500/30 bg-white/[0.01] transition-colors relative">
                                    <div className="space-y-1 text-center">
                                        <svg className="mx-auto h-12 w-12 text-slate-500" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                                            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
                                        </svg>
                                        <div className="flex text-sm text-slate-400 justify-center">
                                            <label htmlFor="file-upload" className="relative cursor-pointer rounded-md font-medium text-cyan-400 hover:text-cyan-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-cyan-500">
                                                <span>Upload a file</span>
                                                <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".pdf,.jpg,.jpeg,.png" />
                                            </label>
                                        </div>
                                        <p className="text-xs text-slate-500 pt-1">
                                            {formData.report_file ? formData.report_file.name : 'PNG, JPG, PDF up to 5MB'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-300 mb-2">Notes / Results Summary</label>
                                <textarea
                                    rows="3"
                                    placeholder="Any additional notes about the report..."
                                    className="w-full bg-[#0B1120] border border-white/10 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-colors placeholder:text-slate-600 resize-none"
                                    value={formData.result}
                                    onChange={(e) => setFormData({ ...formData, result: e.target.value })}
                                ></textarea>
                            </div>

                            <div className="pt-4 border-t border-white/5 flex justify-end space-x-3">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 font-semibold transition-colors cursor-pointer">
                                    Cancel
                                </button>
                                <button type="submit" disabled={uploading} className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold shadow-[0_0_15px_rgba(6,182,212,0.3)] transition-all cursor-pointer flex items-center">
                                    {uploading ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                            Uploading...
                                        </>
                                    ) : (
                                        'Save Report'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
export default LabReports;
