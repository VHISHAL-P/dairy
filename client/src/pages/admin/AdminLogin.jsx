import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Milk, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminLogin = () => {
    const [emailOrUser, setEmailOrUser] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!emailOrUser || !password) {
            toast.error('All fields are required');
            return;
        }
        setLoading(true);
        try {
            // Normalize username "admin" into email wrapper for firebase service
            const email = emailOrUser.includes('@') ? emailOrUser : 'admin@freshdairy.com';
            const userProfile = await login(email, password);
            if (userProfile.role === 'admin') {
                toast.success(`Welcome back, Admin!`);
                navigate('/admin/dashboard');
            } else {
                toast.error('Access Denied. Admins only.');
            }
        } catch (err) {
            toast.error(err.message || 'Login failed. Please verify credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 font-sans">
            <div className="w-full max-w-md space-y-8 rounded-[2.5rem] border border-slate-200 bg-white p-10 shadow-xl">
                <div className="text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-cyan-50 text-cyan-600">
                        <Milk size={32} />
                    </div>
                    <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">Admin Panel</h2>
                    <p className="mt-2 text-sm text-slate-600 opacity-90">
                        Sign in with administrator credentials
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                    <div className="space-y-4 rounded-md shadow-xs">
                        <div>
                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-1">
                                Username / Email
                            </label>
                            <input
                                type="text"
                                required
                                className="w-full rounded-full border border-slate-350 px-4 py-3 outline-none focus:border-cyan-500 transition text-sm"
                                placeholder="admin"
                                value={emailOrUser}
                                onChange={(e) => setEmailOrUser(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-1">
                                Password
                            </label>
                            <input
                                type="password"
                                required
                                className="w-full rounded-full border border-slate-350 px-4 py-3 outline-none focus:border-cyan-500 transition text-sm"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between rounded-xl bg-orange-50 p-4 border border-orange-100">
                        <div className="flex items-start gap-2.5">
                            <ShieldAlert className="text-orange-500 shrink-0 mt-0.5" size={16} />
                            <p className="text-xs text-orange-850 font-medium">
                                Default: <strong>admin</strong> / <strong>admin123</strong>
                            </p>
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="group relative flex w-full justify-center rounded-full bg-cyan-600 px-4 py-3 text-sm font-semibold text-white hover:bg-cyan-700 focus:outline-hidden disabled:opacity-50 transition"
                        >
                            {loading ? 'Authenticating...' : 'Sign In'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminLogin;
