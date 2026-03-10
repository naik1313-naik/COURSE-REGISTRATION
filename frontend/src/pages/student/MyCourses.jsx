import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { PlayCircle, Trash2, ExternalLink, Calendar } from 'lucide-react';
import { toast } from 'react-toastify';

const MyCourses = () => {
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchMyCourses = async () => {
        try {
            const { data } = await api.get('/enrollments/my-courses');
            setEnrollments(data);
        } catch (err) {
            toast.error('Failed to load your courses');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyCourses();
    }, []);

    const handleDrop = async (courseId, title) => {
        if (!window.confirm(`Are you sure you want to drop "${title}"?`)) return;

        try {
            await api.delete(`/enrollments/${courseId}`);
            toast.success('Course dropped successfully');
            fetchMyCourses(); // refresh
        } catch (err) {
            toast.error('Failed to drop course');
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                <div>
                    <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-2">My Learning</h1>
                    <p className="text-slate-400">Manage and track your enrolled courses.</p>
                </div>
                <Link to="/dashboard" className="btn-outline flex items-center justify-center gap-2">
                    <ExternalLink className="w-4 h-4" />
                    Browse More
                </Link>
            </div>

            {enrollments.length === 0 ? (
                <div className="glass-panel p-12 rounded-3xl text-center border-dashed border-white/20">
                    <div className="w-20 h-20 bg-dark-800 rounded-full flex items-center justify-center mx-auto mb-6">
                        <PlayCircle className="w-10 h-10 text-slate-600" />
                    </div>
                    <h3 className="text-2xl font-display font-medium text-white mb-2">No courses yet</h3>
                    <p className="text-slate-400 max-w-md mx-auto mb-8">
                        You haven't enrolled in any courses. Explore our marketplace to start learning today.
                    </p>
                    <Link to="/dashboard" className="btn-primary py-3 px-8">
                        Explore Courses
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {enrollments.map((course) => (
                        <div key={course.id} className="glass-panel p-6 rounded-2xl flex flex-col sm:flex-row gap-6 hover:border-white/20 transition-all bg-dark-800/40">

                            <div className="w-full sm:w-48 h-32 rounded-xl bg-gradient-to-br from-brand-900/50 to-dark-800 flex items-center justify-center shrink-0 border border-white/5 relative overflow-hidden group">
                                <div className="absolute inset-0 bg-brand-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                                <PlayCircle className="w-10 h-10 text-brand-500/50 group-hover:scale-110 group-hover:text-brand-400 transition-all" />
                            </div>

                            <div className="flex-1 flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-lg font-display font-bold text-white line-clamp-2 pr-4 text-brand-300">
                                            {course.title}
                                        </h3>
                                        {course.payment_status === 'Pending' && (
                                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-yellow-500/20 text-yellow-400 border border-yellow-500/20 shrink-0">
                                                Pending
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-slate-400 line-clamp-1 mb-4">By {course.instructor}</p>
                                </div>

                                <div className="flex items-center justify-between mt-auto">
                                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                        <Calendar className="w-4 h-4" />
                                        {new Date(course.enrollment_date).toLocaleDateString()}
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleDrop(course.course_id, course.title)}
                                            className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                                            title="Drop Course"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                        <Link to={`/course/${course.course_id}`} className="btn-primary py-1.5 px-4 text-sm bg-white/10 text-white hover:bg-brand-500 shadow-none">
                                            View
                                        </Link>
                                    </div>
                                </div>
                            </div>

                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyCourses;
