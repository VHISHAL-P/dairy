import { Link, NavLink } from 'react-router-dom';
import { ShoppingCart, Menu, X, Milk, User, LogOut, Shield } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { cartItems } = useCart();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
    } catch {
      toast.error('Logout failed');
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-205/80 bg-white/95 backdrop-blur font-sans">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-wide text-cyan-600">
          <Milk size={24} />
          <span>PureDairy Farms</span>
        </Link>

        <nav className="hidden gap-6 text-sm font-semibold text-slate-600 md:flex items-center">
          <NavLink to="/" className={({ isActive }) => `transition hover:text-cyan-605 ${isActive ? 'text-cyan-600' : ''}`}>Home</NavLink>
          <NavLink to="/products" className={({ isActive }) => `transition hover:text-cyan-605 ${isActive ? 'text-cyan-600' : ''}`}>Products</NavLink>
          <NavLink to="/contact" className={({ isActive }) => `transition hover:text-cyan-605 ${isActive ? 'text-cyan-600' : ''}`}>Contact</NavLink>
          {user ? (
            <>
              <NavLink to="/orders" className={({ isActive }) => `transition hover:text-cyan-655 ${isActive ? 'text-cyan-600' : ''}`}>My Orders</NavLink>
              <NavLink to="/profile" className={({ isActive }) => `transition hover:text-cyan-655 ${isActive ? 'text-cyan-600' : ''}`}>Profile</NavLink>

              {user.role === 'admin' && (
                <NavLink to="/admin/dashboard" className="flex items-center gap-1 rounded-full bg-cyan-50 px-3 py-1.5 text-xs font-bold text-cyan-600 hover:bg-cyan-100 transition">
                  <Shield size={12} />
                  Admin Panel
                </NavLink>
              )}

              <button onClick={handleLogout} className="flex items-center gap-1.5 text-red-500 hover:text-red-700 transition">
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <NavLink to="/login" className="flex items-center gap-1 rounded-full bg-cyan-600 px-4 py-2 text-xs font-bold text-white hover:bg-cyan-700 transition">
              <User size={12} />
              Login
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <Link to="/cart" className="relative rounded-full border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 transition">
            <ShoppingCart size={18} />
            {cartItems.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-cyan-600 text-[10px] font-semibold text-white animate-pulse">
                {cartItems.length}
              </span>
            )}
          </Link>
          <button className="rounded-full border border-slate-200 p-2 text-slate-600 md:hidden hover:bg-slate-50 transition" onClick={() => setOpen(!open)}>
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-white/95 p-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-semibold text-slate-655">
            <NavLink to="/" onClick={() => setOpen(false)} className={({ isActive }) => `py-1 transition ${isActive ? 'text-cyan-600' : ''}`}>Home</NavLink>
            <NavLink to="/products" onClick={() => setOpen(false)} className={({ isActive }) => `py-1 transition ${isActive ? 'text-cyan-600' : ''}`}>Products</NavLink>
            <NavLink to="/contact" onClick={() => setOpen(false)} className={({ isActive }) => `py-1 transition ${isActive ? 'text-cyan-600' : ''}`}>Contact</NavLink>
            {user ? (
              <>
                <NavLink to="/orders" onClick={() => setOpen(false)} className={({ isActive }) => `py-1 transition ${isActive ? 'text-cyan-655' : ''}`}>My Orders</NavLink>
                <NavLink to="/profile" onClick={() => setOpen(false)} className={({ isActive }) => `py-1 transition ${isActive ? 'text-cyan-655' : ''}`}>Profile</NavLink>

                {user.role === 'admin' && (
                  <NavLink to="/admin/dashboard" onClick={() => setOpen(false)} className="flex items-center gap-1 py-1 text-cyan-600">
                    <Shield size={12} />
                    Admin Panel
                  </NavLink>
                )}

                <button onClick={() => { handleLogout(); setOpen(false); }} className="text-left text-red-500 py-1 flex items-center gap-1.5">
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <NavLink to="/login" onClick={() => setOpen(false)} className="py-1 text-cyan-600 flex items-center gap-1.5">
                <User size={16} />
                Login
              </NavLink>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
