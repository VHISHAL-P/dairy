import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, Phone, MapPin, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    address: ''
  });
  const [loading, setLoading] = useState(false);
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone || !form.password || !form.address) {
      toast.error('All fields are required');
      return;
    }

    setLoading(true);
    try {
      await registerUser(form);
      toast.success('Account created successfully!');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-16 sm:px-6 lg:px-8 font-sans">
      <div className="w-full max-w-lg rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-slate-905">Register</h1>
          <p className="text-sm text-slate-500 font-medium">Join us for fresh dairy products delivered to your door</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                Full Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  className="w-full rounded-full border border-slate-300 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-cyan-500 transition"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                Phone Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                  <Phone size={16} />
                </span>
                <input
                  type="text"
                  required
                  placeholder="+91 98765 43210"
                  className="w-full rounded-full border border-slate-300 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-cyan-500 transition"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                <Mail size={16} />
              </span>
              <input
                type="email"
                required
                placeholder="you@email.com"
                className="w-full rounded-full border border-slate-300 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-cyan-500 transition"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                <Lock size={16} />
              </span>
              <input
                type="password"
                required
                placeholder="••••••••"
                className="w-full rounded-full border border-slate-300 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-cyan-500 transition"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
              Delivery Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-450">
                <MapPin size={16} />
              </span>
              <input
                type="text"
                required
                placeholder="Flat No, Street City, State"
                className="w-full rounded-full border border-slate-300 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-cyan-500 transition"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-cyan-600 px-4 py-3 font-semibold text-white hover:bg-cyan-705 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <RefreshCw className="animate-spin" size={16} />}
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-cyan-605 hover:text-cyan-700">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
