import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const DoctorProfile = () => {
    const { id } = useParams();
    const { user } = useContext(AuthContext);
    const [doctor, setDoctor] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    // Appointment Booking State
    const [appointmentDate, setAppointmentDate] = useState('');
    const [bookMessage, setBookMessage] = useState({ text: '', type: '' });

    // Review State (only used for displaying now)

    useEffect(() => {
        const fetchDoctorData = async () => {
            try {
                const docRes = await api.get(`/doctors/${id}`);
                setDoctor(docRes.data);
                
                const revRes = await api.get(`/reviews?doctor_id=${docRes.data.user_id}`);
                setReviews(revRes.data);
            } catch (error) {
                console.error("Failed to fetch doctor profile", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDoctorData();
    }, [id]);

    const handleBookAppointment = async (e) => {
        e.preventDefault();
        setBookMessage({ text: '', type: '' });
        try {
            await api.post('/appointments', {
                doctor_id: doctor.user_id,
                appointment_date: appointmentDate,
            });
            setBookMessage({ text: 'Appointment booked successfully!', type: 'success' });
            setAppointmentDate('');
        } catch (error) {
            setBookMessage({ text: error.response?.data?.message || 'Failed to book appointment', type: 'error' });
        }
    };

    // Reviews are now submitted via the Appointments page.
    if (loading) return <div className="text-center py-12">Loading profile...</div>;
    if (!doctor) return <div className="text-center py-12">Doctor not found.</div>;

    const avgRating = reviews.length > 0 
        ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
        : 'New';

    return (
        <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
            <Link to="/doctors" className="text-blue-400 hover:text-blue-300 hover:underline mb-6 inline-block font-medium">&larr; Back to Doctors</Link>
            
            {/* Profile Header */}
            <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl shadow-lg border border-slate-800 p-8 mb-8 flex flex-col md:flex-row items-center md:items-start gap-8">
                {doctor.profile_photo ? (
                    <img src={doctor.profile_photo} alt={doctor.user?.name} className="h-32 w-32 rounded-full object-cover border-4 border-slate-800 shadow-md" />
                ) : (
                    <div className="h-32 w-32 rounded-full bg-blue-900/50 flex items-center justify-center text-blue-400 font-bold text-4xl shadow-md border-4 border-slate-800">
                        {doctor.user?.name ? doctor.user.name.charAt(0) : 'D'}
                    </div>
                )}
                <div className="flex-grow text-center md:text-left">
                    <h1 className="text-3xl font-bold text-white">Dr. {doctor.user?.name}</h1>
                    <p className="text-lg text-blue-400 font-medium mt-1">{doctor.specialization}</p>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-4 text-sm text-slate-300">
                        <span className="flex items-center"><span className="font-semibold text-slate-400 mr-1">Experience:</span> {doctor.experience_years} years</span>
                        <span className="flex items-center"><span className="font-semibold text-slate-400 mr-1">Rating:</span> ⭐ {avgRating} ({reviews.length} reviews)</span>
                    </div>
                    <p className="mt-4 text-slate-400 leading-relaxed">{doctor.bio || 'This doctor has not provided a bio yet.'}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Booking Section */}
                {user?.role === 'patient' && (
                    <div className="md:col-span-1 bg-slate-900/80 backdrop-blur-md rounded-2xl shadow-lg border border-slate-800 p-6 self-start sticky top-28">
                        <h3 className="text-xl font-bold text-white mb-4">Book Appointment</h3>
                        {bookMessage.text && (
                            <div className={`p-3 rounded-lg mb-4 text-sm border ${bookMessage.type === 'error' ? 'bg-red-900/20 text-red-400 border-red-500/20' : 'bg-green-900/20 text-green-400 border-green-500/20'}`}>
                                {bookMessage.text}
                            </div>
                        )}
                        <form onSubmit={handleBookAppointment} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-400 mb-2">Select Date & Time</label>
                                <input 
                                    type="datetime-local" 
                                    value={appointmentDate}
                                    onChange={(e) => setAppointmentDate(e.target.value)}
                                    min={new Date().toISOString().slice(0, 16)}
                                    className="w-full px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none"
                                    required
                                />
                            </div>
                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-blue-900/20 transition-all border border-blue-500/50">
                                Confirm Booking
                            </button>
                        </form>
                    </div>
                )}

                {/* Reviews Section */}
                <div className={user?.role === 'patient' ? "md:col-span-2" : "md:col-span-3"}>
                    <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl shadow-lg border border-slate-800 p-6">
                        <h3 className="text-xl font-bold text-white mb-6">Patient Reviews</h3>
                        {reviews.length > 0 ? (
                            <div className="space-y-6">
                                {reviews.map(review => (
                                    <div key={review.id} className="border-b border-slate-800 last:border-0 pb-6 last:pb-0">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <p className="font-semibold text-slate-200">{review.is_anonymous ? 'Anonymous' : review.patient?.name}</p>
                                                <p className="text-xs text-slate-500">{new Date(review.created_at).toLocaleDateString()}</p>
                                            </div>
                                            <div className="flex text-yellow-500 text-sm">
                                                {'⭐'.repeat(review.rating)}
                                            </div>
                                        </div>
                                        {review.comment && <p className="text-slate-400 text-sm mt-2">{review.comment}</p>}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-slate-500 text-center py-4">No reviews yet.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoctorProfile;
