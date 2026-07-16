import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, subtotal, total } = useCart();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold text-slate-900">Your Cart</h1>
      {cartItems.length === 0 ? (
        <div className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-10 text-center shadow-sm">
          <p className="text-lg text-slate-700">Your cart is empty.</p>
          <Link to="/products" className="mt-4 inline-block rounded-full bg-amber-600 px-5 py-3 font-semibold text-white">Continue Shopping</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="space-y-4">
            {cartItems.map((item) => (
              <div key={item.id} className="flex flex-col gap-4 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
                <img src={item.image} alt={item.name} className="h-24 w-full rounded-[1rem] object-cover sm:w-24" />
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900">{item.name}</h3>
                  <p className="text-sm text-slate-600">{item.category}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <button onClick={() => updateQuantity(item.id, -1)} className="rounded-full border p-2"><Minus size={14} /></button>
                    <span className="min-w-8 text-center font-semibold">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, 1)} className="rounded-full border p-2"><Plus size={14} /></button>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-amber-700">₹{item.price * item.quantity}</span>
                  <button onClick={() => removeFromCart(item.id)} className="rounded-full border p-2 text-red-500"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Order Summary</h2>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <div className="flex justify-between"><span>Subtotal</span><span>₹{subtotal}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>Free</span></div>
              <div className="flex justify-between font-semibold text-slate-900"><span>Total</span><span>₹{total}</span></div>
            </div>
            <input className="mt-5 w-full rounded-full border border-slate-300 px-4 py-3 text-sm outline-none" placeholder="Coupon code" />
            <button className="mt-3 w-full rounded-full bg-slate-900 px-4 py-3 font-semibold text-white">Apply Coupon</button>
            <Link to="/checkout" className="mt-4 block w-full rounded-full bg-amber-600 px-4 py-3 text-center font-semibold text-white">Proceed to Checkout</Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
