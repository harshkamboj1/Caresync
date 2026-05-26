import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Link } from 'react-router-dom';

const LabReports = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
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
        fetchReports();
    }, []);

    return (
        <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Laboratory Reports</h1>
                        <p className="mt-1 text-sm text-slate-500">Access your test results and lab documentation.</p>
                    </div>
                    <Link to="/dashboard" className="bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                        Back to Dashboard
                    </Link>
                </div>

                {loading ? (
                    <div className="text-center py-12">Loading reports...</div>
                ) : (
                    <div className="space-y-4">
                        {reports.length > 0 ? (
                            reports.map((report) => (
                                <div key={report.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center justify-between hover:border-blue-200 transition-colors">
                                    <div className="flex items-center space-x-4">
                                        <div className="h-12 w-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-slate-900">{report.test_name}</h3>
                                            <p className="text-sm text-slate-500">
                                                Conducted on: {new Date(report.date_conducted).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                        <div className="text-sm text-slate-600 max-w-md truncate">
                                            {report.result || 'Pending Results...'}
                                        </div>
                                        <button className="text-blue-600 hover:text-blue-800 font-medium text-sm">
                                            View Full
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-12 text-slate-500">
                                No lab reports found.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
export default LabReports;
