import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';

const Success = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const sessionId = searchParams.get('session_id');

    useEffect(() => {
        // In a real prod environment we might send session_id to backend 
        // to strictly verify again, though webhook does it securely implicitly.
        const timer = setTimeout(() => {
            navigate('/my-courses');
        }, 5000);

        return () => clearTimeout(timer);
    }, [navigate, sessionId]);

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/20 blur-[120px] rounded-full pointer-events-none" />

            <div className="glass-panel p-10 md:p-14 rounded-3xl w-full max-w-md text-center z-10 animate-slide-up bg-dark-800/60 border border-emerald-500/30">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/20 mb-6">
                    <CheckCircle className="w-10 h-10 text-emerald-400" />
                </div>
                <h2 className="text-3xl font-display font-bold text-white mb-4">Payment Successful!</h2>
                <p className="text-slate-300 mb-8">
                    Thank you for your purchase. Your enrollment is now confirmed and you have full access to the course materials.
                </p>

                <p className="text-sm text-slate-500 mb-6">Redirecting you to your courses...</p>

                <button
                    onClick={() => navigate('/my-courses')}
                    className="btn-primary w-full bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/25"
                >
                    Go to My Courses Now
                </button>
            </div>
        </div>
    );
};

export default Success;
