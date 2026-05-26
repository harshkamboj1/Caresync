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
            await api.put(`/bills/${id}`, { status: 'paid' });
            setBills(bills.map(bill => bill.id === id ? { ...bill, status: 'paid' } : bill));
        } catch (error) {
            console.error("Payment failed", error);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Billing</h1>
                        <p className="mt-1 text-sm text-slate-500">Manage your invoices and payments.</p>
                    </div>
                    <Link to="/dashboard" className="bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                        Back to Dashboard
                    </Link>
                </div>

                {loading ? (
                    <div className="text-center py-12">Loading bills...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {bills.length > 0 ? (
                            bills.map((bill) => (
                                <div key={bill.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col hover:shadow-md transition-shadow">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="text-lg font-bold text-slate-900">Invoice #{bill.id}</h3>
                                        <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                            bill.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                        }`}>
                                            {bill.status.toUpperCase()}
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-600 mb-4">{bill.description}</p>
                                    <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                                        <span className="text-2xl font-bold text-slate-900">${bill.amount}</span>
                                        {bill.status === 'unpaid' && (
                                            <button 
                                                onClick={() => handlePayment(bill.id)}
                                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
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
        </div>
    );
};
export default Bills;
