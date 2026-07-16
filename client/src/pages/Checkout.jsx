import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { addOrder } from '../firebase/firebaseService';
import toast from 'react-hot-toast';

const Checkout = () => {
  const { cartItems, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    address: user?.address || '',
    city: '',
    state: '',
    pin: '',
    payment: 'COD'
  });
  const [placing, setPlacing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      toast.error('Your cart is empty!');
      return;
    }
    if (!user) {
      toast.error('Please login to place an order.');
      navigate('/login');
      return;
    }

    setPlacing(true);
    const orderPayload = {
      userEmail: user.email,
      name: form.name,
      phone: form.phone,
      deliveryAddress: `${form.address}, ${form.city}, ${form.state} - ${form.pin}`,
      products: cartItems.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      })),
      totalPrice: subtotal,
      paymentMethod: form.payment,
    };

    try {
      await addOrder(orderPayload);
      toast.success('Order placed successfully!');
      clearCart();
      navigate('/orders');
    } catch (err) {
      toast.error(err.message || 'Unable to place order.');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 font-sans">
      <h1 className="text-3xl font-bold text-slate-900 leading-tight">Checkout</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-[2rem] border border-slate-205 bg-white p-6 shadow-sm">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">Full Name</label>
              <input
                required
                placeholder="Full Name"
                value={form.name}
                className="w-full rounded-full border border-slate-300 px-4 py-3 text-sm focus:border-cyan-550 outline-none"
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">Phone Number</label>
              <input
                required
                placeholder="Phone Number"
                value={form.phone}
                className="w-full rounded-full border border-slate-300 px-4 py-3 text-sm focus:border-cyan-550 outline-none"
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">Email Address</label>
            <input
              required
              type="email"
              placeholder="Email"
              value={form.email}
              className="w-full rounded-full border border-slate-300 px-4 py-3 text-sm focus:border-cyan-550 outline-none"
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">Street Address</label>
            <input
              required
              placeholder="Delivery Address"
              value={form.address}
              className="w-full rounded-full border border-slate-300 px-4 py-3 text-sm focus:border-cyan-550 outline-none"
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">City</label>
              <input
                required
                placeholder="City"
                className="w-full rounded-full border border-slate-300 px-4 py-3 text-sm focus:border-cyan-550 outline-none"
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">State</label>
              <input
                required
                placeholder="State"
                className="w-full rounded-full border border-slate-300 px-4 py-3 text-sm focus:border-cyan-550 outline-none"
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">PIN Code</label>
              <input
                required
                placeholder="PIN Code"
                className="w-full rounded-full border border-slate-300 px-4 py-3 text-sm focus:border-cyan-550 outline-none"
                onChange={(e) => setForm({ ...form, pin: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">Payment Method</label>
            <select
              value={form.payment}
              onChange={(e) => setForm({ ...form, payment: e.target.value })}
              className="w-full rounded-full border border-slate-300 px-4 py-3 text-sm bg-white focus:border-cyan-550 outline-none font-semibold text-slate-700"
            >
              <option value="COD">Cash on Delivery</option>
              <option value="UPI">UPI Payment</option>
              <option value="Card">Credit / Debit Card</option>
              <option value="NetBanking">Net Banking</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={placing}
            className="w-full rounded-full bg-cyan-600 px-4 py-3 font-semibold text-white hover:bg-cyan-700 transition disabled:opacity-50"
          >
            {placing ? 'Processing Order...' : 'Place Order'}
          </button>
        </form>

        <div className="rounded-[2rem] border border-slate-205 bg-white p-6 shadow-sm self-start space-y-4">
          <h2 className="text-lg font-bold text-slate-900 border-b pb-2">Order Items</h2>
          <div className="space-y-3 text-sm text-slate-655 font-medium">
            {cartItems.map((item) => (
              <div key={item.id} className="flex justify-between items-center py-1">
                <span>{item.name} <span className="text-slate-400 text-xs">× {item.quantity}</span></span>
                <span className="font-bold text-slate-750">₹{item.price * item.quantity}</span>
              </div>
            ))}
            <div className="border-t pt-3 font-bold text-slate-900 flex justify-between text-base">
              <span>Grand Total</span>
              <span className="text-cyan-650">₹{subtotal}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
