import { useState, useEffect } from 'react';
import api from '../api/axios';

const Fees = () => {
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('pending'); // 'pending' or 'paid'

    useEffect(() => {
        const fetchBills = async () => {
            try {
                const response = await api.get('/bills');
                setBills(response.data);
            } catch (error) {
                console.error("Failed to fetch bills", error);
            } finally {
                setLoading(false);
            }
        };
        fetchBills();
    }, []);

    // Filter bills into pending (unpaid) and paid
    const pendingBills = bills.filter(bill => bill.status === 'unpaid');
    const paidBills = bills.filter(bill => bill.status === 'paid');

    // Calculations
    const totalEarned = paidBills.reduce((sum, bill) => sum + (bill.amount || 0), 0);
    const pendingAmount = pendingBills.reduce((sum, bill) => sum + (bill.amount || 0), 0);

    return (
        <div className="py-8 px-4 sm:px-6 lg:px-12 w-full min-h-full flex flex-col">
            <div className="mb-8 flex-shrink-0">
                <h1 className="text-3xl font-bold text-white">Fees Dashboard</h1>
                <p className="mt-1 text-sm text-slate-400">Track and manage patient consultation invoices and collections.</p>
            </div>

            {loading ? (
                <div className="text-center py-12 text-slate-400 flex-1 flex items-center justify-center">
                    Loading fees records...
                </div>
            ) : (
                <div className="flex-1 flex flex-col min-h-0 space-y-8">
                    {/* STATS OVERVIEW CARDS */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 flex-shrink-0">
                        {/* Total Earned Card */}
                        <div className="bg-slate-900/70 backdrop-blur-md rounded-2xl border border-slate-800 p-6 flex items-center justify-between shadow-lg shadow-emerald-950/10">
                            <div>
                                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Earned (Paid)</span>
                                <p className="text-3xl font-extrabold text-emerald-400 mt-2">${totalEarned.toLocaleString()}</p>
                            </div>
                            <div className="bg-emerald-950/40 text-emerald-400 p-3 rounded-xl border border-emerald-500/10">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            </div>
                        </div>

                        {/* Pending Fees Card */}
                        <div className="bg-slate-900/70 backdrop-blur-md rounded-2xl border border-slate-800 p-6 flex items-center justify-between shadow-lg shadow-orange-950/10">
                            <div>
                                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pending Fees</span>
                                <p className="text-3xl font-extrabold text-orange-400 mt-2">${pendingAmount.toLocaleString()}</p>
                            </div>
                            <div className="bg-orange-950/40 text-orange-400 p-3 rounded-xl border border-orange-500/10">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            </div>
                        </div>

                        {/* Total Invoices Card */}
                        <div className="bg-slate-900/70 backdrop-blur-md rounded-2xl border border-slate-800 p-6 flex items-center justify-between shadow-lg shadow-blue-950/10">
                            <div>
                                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Billed Invoices</span>
                                <p className="text-3xl font-extrabold text-blue-400 mt-2">{bills.length}</p>
                            </div>
                            <div className="bg-blue-950/40 text-blue-400 p-3 rounded-xl border border-blue-500/10">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                            </div>
                        </div>
                    </div>

                    {/* TABS HEADER */}
                    <div className="flex-shrink-0 flex space-x-4 border-b border-slate-800/80 pb-px">
                        <button 
                            onClick={() => setActiveTab('pending')}
                            className={`pb-4 px-4 font-semibold text-sm transition-all border-b-2 relative cursor-pointer ${
                                activeTab === 'pending' 
                                    ? 'text-blue-400 border-blue-500 font-bold' 
                                    : 'text-slate-400 border-transparent hover:text-white'
                            }`}
                        >
                            Pending Fees ({pendingBills.length})
                        </button>
                        <button 
                            onClick={() => setActiveTab('paid')}
                            className={`pb-4 px-4 font-semibold text-sm transition-all border-b-2 relative cursor-pointer ${
                                activeTab === 'paid' 
                                    ? 'text-blue-400 border-blue-500 font-bold' 
                                    : 'text-slate-400 border-transparent hover:text-white'
                            }`}
                        >
                            Paid Fees ({paidBills.length})
                        </button>
                    </div>

                    {/* BILLS GRID VIEW */}
                    <div className="flex-1 min-h-0 overflow-y-auto pr-1 no-scrollbar pb-6">
                        {activeTab === 'pending' ? (
                            pendingBills.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {pendingBills.map((bill) => (
                                        <div key={bill.id} className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-md hover:border-slate-700 transition flex flex-col h-full relative">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="min-w-0 flex-1 mr-2">
                                                    <span className="text-xs text-slate-500">Invoice ID</span>
                                                    <h3 className="text-md font-bold text-slate-200 truncate" title={bill.id}>#{bill.id}</h3>
                                                </div>
                                                <span className="px-2.5 py-0.5 inline-flex text-[10px] leading-5 font-bold rounded-lg bg-orange-950/40 text-orange-400 border border-orange-500/20 uppercase">
                                                    Pending
                                                </span>
                                            </div>
                                            <p className="text-slate-300 text-sm font-medium mb-1">Patient: <span className="text-slate-100 font-semibold">{bill.patient?.name || 'Unknown'}</span></p>
                                            <p className="text-xs text-slate-500 mb-4">{bill.patient?.email || 'N/A'}</p>
                                            <p className="text-xs text-slate-400 bg-slate-950/30 p-3 rounded-xl border border-slate-800/40 flex-1 mb-6 leading-relaxed">
                                                {bill.description || 'Consultation fee.'}
                                            </p>
                                            <div className="flex items-center justify-between border-t border-slate-800 pt-4 mt-auto">
                                                <span className="text-2xl font-black text-slate-100">${bill.amount}</span>
                                                {bill.appointment && (
                                                    <span className="text-[10px] font-semibold text-slate-500">
                                                        {new Date(bill.appointment.appointment_date).toLocaleDateString()}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-16 text-slate-500 bg-slate-900/40 rounded-2xl border border-slate-800/60 shadow-inner">
                                    No pending patient fees found. Keep up the great work!
                                </div>
                            )
                        ) : (
                            paidBills.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {paidBills.map((bill) => (
                                        <div key={bill.id} className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-md hover:border-slate-700 transition flex flex-col h-full relative">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="min-w-0 flex-1 mr-2">
                                                    <span className="text-xs text-slate-500">Invoice ID</span>
                                                    <h3 className="text-md font-bold text-slate-200 truncate" title={bill.id}>#{bill.id}</h3>
                                                </div>
                                                <span className="px-2.5 py-0.5 inline-flex text-[10px] leading-5 font-bold rounded-lg bg-emerald-950/40 text-emerald-400 border border-emerald-500/20 uppercase">
                                                    Paid
                                                </span>
                                            </div>
                                            <p className="text-slate-300 text-sm font-medium mb-1">Patient: <span className="text-slate-100 font-semibold">{bill.patient?.name || 'Unknown'}</span></p>
                                            <p className="text-xs text-slate-500 mb-4">{bill.patient?.email || 'N/A'}</p>
                                            <p className="text-xs text-slate-400 bg-slate-950/30 p-3 rounded-xl border border-slate-800/40 flex-1 mb-6 leading-relaxed">
                                                {bill.description || 'Consultation fee.'}
                                            </p>
                                            <div className="flex items-center justify-between border-t border-slate-800 pt-4 mt-auto">
                                                <span className="text-2xl font-black text-slate-100">${bill.amount}</span>
                                                {bill.appointment && (
                                                    <span className="text-[10px] font-semibold text-slate-500">
                                                        {new Date(bill.appointment.appointment_date).toLocaleDateString()}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-16 text-slate-500 bg-slate-900/40 rounded-2xl border border-slate-800/60 shadow-inner">
                                    No completed fee payments recorded yet.
                                </div>
                            )
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Fees;
