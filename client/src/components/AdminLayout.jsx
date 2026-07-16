import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    Package,
    Boxes,
    ShoppingCart,
    Users,
    Settings,
    LogOut,
    Menu,
    X,
    Milk
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminLayout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
            toast.success('Logged out successfully');
            navigate('/admin');
        } catch {
            toast.error('Logout failed');
        }
    };

    const navItems = [
        { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/admin/products', label: 'Products', icon: Package },
        { to: '/admin/stock', label: 'Stock', icon: Boxes },
        { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
        { to: '/admin/customers', label: 'Customers', icon: Users },
        { to: '/admin/settings', label: 'Settings', icon: Settings },
    ];

    return (
        <div className="flex h-screen bg-slate-100 font-sans">
            {/* Mobile Sidebar Back Drop */}
            {sidebarOpen && (
                <div
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs md:hidden"
                />
            )}

            {/* Sidebar Navigation */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-68 flex-col border-r border-slate-200 bg-white transition-transform duration-300 md:static md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="flex h-16 items-center justify-between px-6 border-b border-slate-200">
                    <div className="flex items-center gap-2 text-cyan-600 font-bold text-lg">
                        <Milk size={24} />
                        <span>PureDairy Admin</span>
                    </div>
                    <button onClick={() => setSidebarOpen(false)} className="rounded-md p-1 hover:bg-slate-100 md:hidden">
                        <X size={20} className="text-slate-600" />
                    </button>
                </div>

                <nav className="flex-1 space-y-1 px-4 py-6">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            onClick={() => setSidebarOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${isActive
                                    ? 'bg-cyan-50 text-cyan-600'
                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                }`
                            }
                        >
                            <item.icon size={18} />
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="border-t border-slate-200 p-4">
                    <div className="mb-4 px-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Logged in as {user?.name || 'Admin'}
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 transition"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex flex-1 flex-col overflow-hidden">
                <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
                    <button onClick={() => setSidebarOpen(true)} className="rounded-md p-1.5 hover:bg-slate-100 md:hidden">
                        <Menu size={22} className="text-slate-600" />
                    </button>
                    <div className="text-sm text-slate-500 font-medium hidden sm:block">
                        Dashboard management panel
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Node</span>
                    </div>
                </header>

                <main className="flex-1 overflow-x-hidden overflow-y-auto p-6 md:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
