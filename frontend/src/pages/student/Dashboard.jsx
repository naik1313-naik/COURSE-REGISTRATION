import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { Search, Book, Clock, Users, PlayCircle, Sparkles } from 'lucide-react';

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [courses, setCourses] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [coursesRes, recsRes] = await Promise.all([
                    api.get('/courses'),
                    api.get('/recommendations')
                ]);
                setCourses(coursesRes.data);
                setRecommendations(recsRes.data);
            } catch (err) {
                console.error('Failed to fetch dashboard data', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const filteredCourses = courses.filter(c =>
        c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">

            {/* Welcome Banner */}
            <div className="relative overflow-hidden glass-panel rounded-3xl p-8 md:p-12 border-brand-500/20">
                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 blur-[80px] rounded-full pointer-events-none" />
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-2">
                            Welcome back, {user.name.split(' ')[0]}! 👋
                        </h1>
                        <p className="text-slate-400 max-w-xl text-lg">
                            Ready to continue your learning journey? Explore our new courses or jump right back into where you left off.
                        </p>
                    </div>
                    <Link to="/my-courses" className="btn-primary py-3 px-6 whitespace-nowrap">
                        <PlayCircle className="w-5 h-5 inline mr-2" />
                        My Learning
                    </Link>
                </div>
            </div>

            {/* AI Recommendations */}
            {recommendations.length > 0 && (
                <section className="space-y-6">
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-6 h-6 text-brand-400" />
                        <h2 className="text-2xl font-display font-bold text-white">Recommended for You</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {recommendations.map(course => (
                            <CourseCard key={course.id} course={course} />
                        ))}
                    </div>
                </section>
            )}

            {/* Course Marketplace */}
            <section className="space-y-6 pt-6 border-t border-white/5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <h2 className="text-2xl font-display font-bold text-white">Explore All Courses</h2>
                    <div className="relative w-full md:w-96">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-slate-500" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search courses or categories..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="input-field pl-10 bg-dark-800"
                        />
                    </div>
                </div>

                {filteredCourses.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredCourses.map(course => (
                            <CourseCard key={course.id} course={course} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12 text-slate-500">
                        No courses found matching "{searchTerm}"
                    </div>
                )}
            </section>

        </div>
    );
};

const CourseCard = ({ course }) => (
    <Link
        to={`/course/${course.id}`}
        className="glass-panel group rounded-2xl overflow-hidden hover:border-brand-500/30 transition-all duration-300 flex flex-col h-full hover:shadow-2xl hover:shadow-brand-500/10 hover:-translate-y-1 bg-dark-800/40"
    >
        <div className="h-40 bg-gradient-to-br from-dark-700 to-dark-800 relative p-6 flex flex-col justify-between">
            <div className="flex justify-between items-start">
                <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-medium text-slate-200">
                    {course.category || 'General'}
                </span>
                <span className="font-display font-bold text-brand-400 bg-brand-500/10 px-3 py-1 rounded-full text-sm">
                    {parseFloat(course.price) === 0 ? 'FREE' : `$${course.price}`}
                </span>
            </div>
            <Book className="w-12 h-12 text-slate-600/50 absolute bottom-[-10px] right-4 group-hover:scale-110 group-hover:text-brand-500/20 transition-all duration-500" />
        </div>

        <div className="p-5 flex-1 flex flex-col">
            <h3 className="text-lg font-display font-bold text-white mb-2 line-clamp-2 group-hover:text-brand-300 transition-colors">
                {course.title}
            </h3>
            <p className="text-sm text-slate-400 mb-4 line-clamp-2 flex-1">
                {course.description}
            </p>

            <div className="flex items-center gap-4 text-xs text-slate-500 pt-4 border-t border-white/5 mt-auto">
                <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4" />
                    <span>{course.capacity} cap</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    <span>Self-paced</span>
                </div>
            </div>
        </div>
    </Link>
);

export default Dashboard;
