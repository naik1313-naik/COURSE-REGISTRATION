import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { Clock, Users, Tag, Award, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'react-toastify';

const CourseDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);

    const [course, setCourse] = useState(null);
    const [enrollmentStatus, setEnrollmentStatus] = useState(null); // null = not enrolled, 'Pending', 'Completed'
    const [loading, setLoading] = useState(true);
    const [enrolling, setEnrolling] = useState(false);

    useEffect(() => {
        const fetchCourseAndStatus = async () => {
            try {
                const [courseRes, enrollmentsRes] = await Promise.all([
                    api.get(`/courses/${id}`),
                    api.get('/enrollments/my-courses')
                ]);

                setCourse(courseRes.data);

                const existingEnrollment = enrollmentsRes.data.find(e => e.course_id === parseInt(id));
                if (existingEnrollment) {
                    setEnrollmentStatus(existingEnrollment.payment_status);
                }
            } catch (err) {
                console.error(err);
                toast.error('Failed to load course details');
                navigate('/dashboard');
            } finally {
                setLoading(false);
            }
        };
        fetchCourseAndStatus();
    }, [id, navigate]);

    const handleEnroll = async () => {
        setEnrolling(true);
        try {
            if (parseFloat(course.price) === 0) {
                // Free course, direct enrollment
                await api.post('/enrollments', { courseId: course.id });
                toast.success(`Successfully enrolled in ${course.title}!`);
                setEnrollmentStatus('Completed');
            } else {
                // Paid course, redirect to Stripe session creation
                const { data } = await api.post('/payments/create-checkout-session', { courseId: course.id });
                // Redirect to Stripe Checkout
                window.location.href = data.url;
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Enrollment failed');
        } finally {
            setEnrolling(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
        </div>
    );

    if (!course) return null;

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="glass-panel overflow-hidden rounded-3xl border-white/10">

                {/* Header Hero */}
                <div className="h-64 md:h-80 bg-gradient-to-br from-dark-800 to-dark-900 border-b border-white/5 flex items-end relative overflow-hidden">
                    <div className="absolute inset-0 bg-brand-500/5 pattern-dots" />
                    <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-500/20 blur-[100px] rounded-full pointer-events-none" />

                    <div className="relative z-10 p-8 md:p-12 w-full">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 mb-4 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold text-brand-300">
                            <Tag className="w-3 h-3" />
                            {course.category || 'General'}
                        </span>
                        <h1 className="text-3xl md:text-5xl font-display font-bold text-white mb-4 leading-tight">{course.title}</h1>
                        <p className="text-slate-400 text-lg flex items-center gap-2">
                            By <span className="text-slate-200 font-medium">{course.instructor}</span>
                        </p>
                    </div>
                </div>

                {/* Content Body */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-8 md:p-12 bg-dark-800/40">

                    <div className="md:col-span-2 space-y-8">
                        <section>
                            <h2 className="text-2xl font-display font-semibold text-white mb-4">About this course</h2>
                            <p className="text-slate-300 leading-relaxed whitespace-pre-line">
                                {course.description || "No detailed description provided for this course."}
                            </p>
                        </section>

                        <section className="p-6 rounded-2xl bg-dark-900/50 border border-white/5 flex flex-col gap-4">
                            <div className="flex items-center gap-3 text-slate-300">
                                <CheckCircle className="w-5 h-5 text-brand-400" />
                                <span>Lifetime access to course materials</span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-300">
                                <Award className="w-5 h-5 text-brand-400" />
                                <span>Certificate of completion</span>
                            </div>
                        </section>
                    </div>

                    {/* Action Sidebar */}
                    <div className="space-y-6">
                        <div className="p-6 rounded-2xl bg-dark-900/80 border border-white/5 border-t-white/10 shadow-xl">
                            <div className="text-3xl font-display font-bold text-white mb-6 text-center">
                                {parseFloat(course.price) === 0 ? 'Free' : `$${course.price}`}
                            </div>

                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between text-sm text-slate-400">
                                    <span className="flex items-center gap-2"><Users className="w-4 h-4" /> Capacity</span>
                                    <span className="font-medium text-slate-200">{course.capacity} students</span>
                                </div>
                                <div className="flex justify-between text-sm text-slate-400">
                                    <span className="flex items-center gap-2"><Clock className="w-4 h-4" /> Format</span>
                                    <span className="font-medium text-slate-200">Self-paced</span>
                                </div>
                            </div>

                            {enrollmentStatus === 'Completed' ? (
                                <button className="btn-outline w-full cursor-default bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10 hover:border-emerald-500/30">
                                    <CheckCircle className="w-5 h-5 inline mr-2" />
                                    Enrolled
                                </button>
                            ) : enrollmentStatus === 'Pending' ? (
                                <button
                                    onClick={handleEnroll}
                                    disabled={enrolling}
                                    className="btn-primary w-full bg-yellow-500 hover:bg-yellow-600 shadow-yellow-500/25"
                                >
                                    {enrolling ? 'Processing...' : 'Complete Payment'}
                                </button>
                            ) : (
                                <button
                                    onClick={handleEnroll}
                                    disabled={enrolling}
                                    className="btn-primary w-full"
                                >
                                    {enrolling ? 'Processing...' : (parseFloat(course.price) === 0 ? 'Enroll Now' : 'Buy Now')}
                                </button>
                            )}
                        </div>

                        {enrollmentStatus === 'Pending' && (
                            <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-sm flex gap-3">
                                <AlertCircle className="w-5 h-5 shrink-0" />
                                <p>Your previous payment attempt is pending. Click above to complete checkout via Stripe.</p>
                            </div>
                        )}

                    </div>

                </div>
            </div>
        </div>
    );
};

export default CourseDetails;
