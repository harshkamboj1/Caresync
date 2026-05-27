import { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const MyReviews = () => {
    const { user } = useContext(AuthContext);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                // Fetch reviews specifically for this doctor
                const response = await api.get(`/reviews?doctor_id=${user.id}`);
                setReviews(response.data);
            } catch (error) {
                console.error("Failed to fetch reviews", error);
            } finally {
                setLoading(false);
            }
        };
        fetchReviews();
    }, [user.id]);

    const avgRating = reviews.length > 0 
        ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
        : '0.0';

    return (
        <div className="py-8 px-4 sm:px-6 lg:px-12 w-full max-w-5xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white">Patient Reviews</h1>
                <p className="mt-1 text-sm text-slate-400">See what your patients are saying about you.</p>
            </div>

            {loading ? (
                <div className="text-center py-12 text-slate-400">Loading reviews...</div>
            ) : (
                <>
                    <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl shadow-lg border border-slate-800 p-6 mb-8 flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-bold text-white">Average Rating</h3>
                            <p className="text-sm text-slate-400">Based on {reviews.length} reviews</p>
                        </div>
                        <div className="flex items-center space-x-2">
                            <span className="text-4xl font-extrabold text-white">{avgRating}</span>
                            <span className="text-yellow-500 text-2xl">⭐</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {reviews.length > 0 ? (
                            reviews.map(review => (
                                <div key={review.id} className="bg-slate-900/80 backdrop-blur-md rounded-2xl shadow-lg border border-slate-800 p-6 flex flex-col">
                                    <div className="flex justify-between items-start mb-4 border-b border-slate-800/50 pb-4">
                                        <div>
                                            <p className="font-semibold text-slate-200 text-lg">
                                                {review.is_anonymous ? 'Anonymous Patient' : review.patient?.name || 'Unknown Patient'}
                                            </p>
                                            <p className="text-xs text-slate-500 mt-0.5">{new Date(review.created_at).toLocaleDateString()}</p>
                                        </div>
                                        <div className="flex text-yellow-500 text-sm bg-slate-950/50 px-3 py-1.5 rounded-lg border border-slate-800">
                                            {'⭐'.repeat(review.rating)}
                                        </div>
                                    </div>
                                    <div className="flex-1">
                                        {review.comment ? (
                                            <p className="text-slate-300 text-sm leading-relaxed italic">"{review.comment}"</p>
                                        ) : (
                                            <p className="text-slate-500 text-sm italic">No comment provided.</p>
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-full text-center py-12 text-slate-500 bg-slate-900/40 rounded-2xl border border-slate-800 border-dashed">
                                You don't have any reviews yet.
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default MyReviews;
