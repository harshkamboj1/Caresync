import { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Bills = () => {
    const { user } = useContext(AuthContext);
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);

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

    const handlePayment = async (id) => {
        try {
            const now = new Date().toISOString();
            await api.put(`/bills/${id}`, { status: 'paid', paid_at: now });
            setBills(bills.map(bill => bill.id === id ? { ...bill, status: 'paid', paid_at: now } : bill));
        } catch (error) {
            console.error("Payment failed", error);
        }
    };

    return (
        <div className="py-8 px-4 sm:px-6 lg:px-12 w-full">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white">Billing</h1>
                <p className="mt-1 text-sm text-slate-400">Manage your invoices and payments.</p>
            </div>

            {loading ? (
                <div className="text-center py-12 text-slate-400">Loading bills...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {bills.length > 0 ? (
                        bills.map((bill) => (
                            <div key={bill.id} className="bg-slate-900/80 backdrop-blur-md rounded-2xl shadow-lg border border-slate-800 p-6 flex flex-col hover:border-slate-700 transition-colors">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-lg font-bold text-white">Invoice #{bill.id}</h3>
                                    <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-lg border ${
                                        bill.status === 'paid' ? 'bg-emerald-900/30 text-emerald-400 border-emerald-500/20' : 'bg-red-900/30 text-red-400 border-red-500/20'
                                    }`}>
                                        {bill.status.toUpperCase()}
                                    </span>
                                </div>
                                <div className="text-sm text-slate-300 mb-2">
                                    <span className="font-semibold text-slate-400">To: </span>
                                    Dr. {bill.doctor?.name || 'Unknown'}
                                </div>
                                <p className="text-sm text-slate-400 mb-4">{bill.description}</p>
                                {bill.status === 'paid' && bill.paid_at && (
                                    <div className="text-xs text-slate-500 mb-3 border-l-2 border-emerald-500/50 pl-2">
                                        Paid on {new Date(bill.paid_at).toLocaleString()}
                                    </div>
                                )}
                                <div className="mt-auto pt-4 border-t border-slate-800 flex items-center justify-between">
                                    <span className="text-2xl font-bold text-white">${bill.amount}</span>
                                    {bill.status === 'unpaid' && (
                                        <button 
                                            onClick={() => handlePayment(bill.id)}
                                            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl shadow-lg shadow-blue-900/20 border border-blue-500/50 text-sm font-medium transition-all">
                                            Pay Now
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full text-center py-12 text-slate-500">
                            No bills found.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
export default Bills;
