import { useState, useEffect } from 'react';
import api from '../../services/api';
import { Activity, Users, BookOpen, DollarSign, Plus, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
    const [stats, setStats] = useState({ totalStudents: 0, totalCourses: 0, totalRevenue: 0, totalEnrollments: 0 });
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCourse, setEditingCourse] = useState(null);
    const [formData, setFormData] = useState({ title: '', description: '', instructor: '', price: 0, capacity: 50, category: '' });

    const fetchData = async () => {
        try {
            const [statsRes, coursesRes] = await Promise.all([
                api.get('/admin/analytics'),
                api.get('/courses')
            ]);
            setStats(statsRes.data);
            setCourses(coursesRes.data);
        } catch (err) {
            toast.error('Failed to load admin data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleOpenModal = (course = null) => {
        if (course) {
            setEditingCourse(course);
            setFormData(course);
        } else {
            setEditingCourse(null);
            setFormData({ title: '', description: '', instructor: '', price: 0, capacity: 50, category: '' });
        }
        setIsModalOpen(true);
    };

    const handleSaveCourse = async (e) => {
        e.preventDefault();
        try {
            if (editingCourse) {
                await api.put(`/courses/${editingCourse.id}`, formData);
                toast.success('Course updated');
            } else {
                await api.post('/courses', formData);
                toast.success('Course created');
            }
            setIsModalOpen(false);
            fetchData(); // Refresh Data
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error saving course');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this course?')) return;
        try {
            await api.delete(`/courses/${id}`);
            toast.success('Course deleted');
            fetchData();
        } catch (err) {
            toast.error('Error deleting course');
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 animate-fade-in relative z-10">

            {/* Analytics Overview */}
            <section>
                <h2 className="text-2xl font-display font-bold text-white mb-6">Overview</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard title="Total Students" value={stats.totalStudents} icon={Users} color="text-blue-400" />
                    <StatCard title="Active Courses" value={stats.totalCourses} icon={BookOpen} color="text-emerald-400" />
                    <StatCard title="Revenue" value={`$${parseFloat(stats.totalRevenue).toLocaleString()}`} icon={DollarSign} color="text-yellow-400" />
                    <StatCard title="Total Enrollments" value={stats.totalEnrollments} icon={Activity} color="text-purple-400" />
                </div>
            </section>

            {/* Course Management */}
            <section className="glass-panel rounded-2xl p-6 bg-dark-800/60">
                <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                    <h2 className="text-2xl font-display font-bold text-white">Course Management</h2>
                    <button onClick={() => handleOpenModal()} className="btn-primary flex items-center gap-2">
                        <Plus className="w-4 h-4" /> Add New Course
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-700 bg-dark-900/50">
                                <th className="p-4 text-sm font-semibold text-slate-300">Title</th>
                                <th className="p-4 text-sm font-semibold text-slate-300">Instructor</th>
                                <th className="p-4 text-sm font-semibold text-slate-300">Category</th>
                                <th className="p-4 text-sm font-semibold text-slate-300">Price</th>
                                <th className="p-4 text-sm font-semibold text-slate-300">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {courses.map(course => (
                                <tr key={course.id} className="border-b border-dark-700/50 hover:bg-white/5 transition-colors">
                                    <td className="p-4 text-slate-200 font-medium">{course.title}</td>
                                    <td className="p-4 text-slate-400">{course.instructor}</td>
                                    <td className="p-4 text-slate-400">
                                        <span className="px-2 py-1 bg-white/5 rounded text-xs">{course.category}</span>
                                    </td>
                                    <td className="p-4 text-brand-400 font-medium">
                                        {parseFloat(course.price) === 0 ? 'Free' : `$${course.price}`}
                                    </td>
                                    <td className="p-4 flex gap-3">
                                        <button onClick={() => handleOpenModal(course)} className="p-2 text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 rounded-lg transition-colors">
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                        <button onClick={() => handleDelete(course.id)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Course Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-dark-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-panel bg-dark-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-slide-up shadow-2xl border border-white/10">
                        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-dark-900/50 sticky top-0 z-10">
                            <h3 className="text-xl font-display font-bold text-white">
                                {editingCourse ? 'Edit Course' : 'Create New Course'}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
                        </div>

                        <form onSubmit={handleSaveCourse} className="p-6 space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-slate-300">Course Title *</label>
                                    <input required className="input-field" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-slate-300">Instructor Name *</label>
                                    <input required className="input-field" value={formData.instructor} onChange={e => setFormData({ ...formData, instructor: e.target.value })} />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-slate-300">Category</label>
                                    <input className="input-field" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} placeholder="e.g. Web Development" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-slate-300">Price ($)</label>
                                        <input type="number" step="0.01" className="input-field" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-slate-300">Capacity</label>
                                        <input type="number" className="input-field" value={formData.capacity} onChange={e => setFormData({ ...formData, capacity: e.target.value })} />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-medium text-slate-300">Description</label>
                                <textarea rows="4" className="input-field resize-none" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-outline">Cancel</button>
                                <button type="submit" className="btn-primary">{editingCourse ? 'Save Changes' : 'Create Course'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="glass-panel bg-dark-800/50 p-6 rounded-2xl flex items-center justify-between border border-white/5">
        <div>
            <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
            <h3 className="text-3xl font-display font-bold text-white">{value}</h3>
        </div>
        <div className={`w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center ${color}`}>
            <Icon className="w-6 h-6" />
        </div>
    </div>
);

export default AdminDashboard;
