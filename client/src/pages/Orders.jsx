import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { subscribeOrders, cancelOrder } from '../firebase/firebaseService';
import { RefreshCw, Package, Truck, CheckCircle2, ShieldAlert, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelingId, setCancelingId] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    // Subscribe to orders list in real-time
    const unsubscribe = subscribeOrders((data) => {
      // Filter orders placed by this specific user
      const userOrders = data.filter((o) => o.userEmail === user.email);
      setOrders(userOrders);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleCancelOrder = async (orderId) => {
    if (window.confirm('Are you sure you want to cancel this order?')) {
      setCancelingId(orderId);
      try {
        await cancelOrder(orderId);
        toast.success('Order cancelled successfully.');
      } catch (err) {
        toast.error(err.message || 'Failed to cancel order.');
      } finally {
        setCancelingId(null);
      }
    }
  };

  const getStatusStep = (status) => {
    const steps = ['Pending', 'Processing', 'Packed', 'Shipped', 'Delivered'];
    return steps.indexOf(status);
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center font-sans">
        <ShieldAlert className="mx-auto text-amber-500" size={48} />
        <h2 className="mt-4 text-2xl font-bold text-slate-800">Please Sign In</h2>
        <p className="mt-2 text-slate-500">You must be logged in to view your order history.</p>
        <Link to="/login" className="mt-4 inline-block rounded-full bg-cyan-600 px-6 py-2.5 font-semibold text-white hover:bg-cyan-700 transition">
          Login now
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <RefreshCw className="animate-spin text-cyan-600" size={32} />
        <span className="ml-3 font-semibold text-slate-655">Loading Order History...</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 font-sans">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 leading-tight">My Orders</h1>
          <p className="mt-1 text-slate-500 text-sm">Track your purchases and view order logs.</p>
        </div>
        <Link to="/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-600 hover:text-cyan-705">
          <ArrowLeft size={16} /> Continue Shopping
        </Link>
      </div>

      <div className="space-y-6">
        {orders.length === 0 ? (
          <div className="rounded-[2rem] border border-slate-205 bg-white p-8 text-center text-slate-450">
            No orders found under this account.
          </div>
        ) : (
          orders.map((order) => {
            const currentStep = getStatusStep(order.orderStatus);
            const isCancelled = order.orderStatus === 'Cancelled';
            const showCancelBtn = order.orderStatus === 'Pending';

            return (
              <div key={order.id} className="rounded-[2.5rem] border border-slate-200 bg-white p-6 shadow-xsHover transition hover:shadow-sm">
                {/* Header Info */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-4">
                  <div>
                    <h3 className="font-mono text-cyan-600 font-bold text-sm">
                      Order #{String(order.id || order._id).slice(-8).toUpperCase()}
                    </h3>
                    <p className="text-xs text-slate-400 font-medium">Placed on: {new Date(order.orderDate).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-450 block font-semibold uppercase tracking-wider">Grand Total</span>
                    <span className="text-lg font-bold text-slate-805">₹{order.totalPrice}</span>
                  </div>
                </div>

                {/* Items and Tracking Grid */}
                <div className="grid gap-6 py-6 md:grid-cols-[1.1fr_0.9fr] items-start">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Products</h4>
                    <div className="space-y-2 border-b pb-4">
                      {order.products?.map((prod, idx) => (
                        <div key={idx} className="flex justify-between text-sm font-medium text-slate-655">
                          <span>{prod.name} <span className="text-slate-405 text-xs">× {prod.quantity}</span></span>
                          <span className="text-slate-800">₹{prod.price * prod.quantity}</span>
                        </div>
                      ))}
                    </div>
                    {/* Delivery summary */}
                    <div className="pt-4 text-xs font-medium text-slate-500 space-y-1">
                      <p className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">Shipping Address</p>
                      <p>{order.deliveryAddress}</p>
                      <p>Type: <span className="uppercase text-slate-700 font-semibold">{order.paymentMethod}</span></p>
                    </div>
                  </div>

                  {/* Operational Status */}
                  <div className="rounded-[1.75rem] bg-slate-50 p-5 border border-slate-100 flex flex-col justify-between min-h-[12rem]">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-405 mb-3">Live Status</h4>

                      {isCancelled ? (
                        <div className="flex items-center gap-2 text-rose-600 font-bold text-sm">
                          <ShieldAlert size={18} />
                          <span>Order Cancelled</span>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="flex justify-between text-xs font-bold text-slate-500 uppercase">
                            <span>Status: {order.orderStatus}</span>
                            <span>{currentStep === 4 ? '100% Completed' : `${(currentStep + 1) * 20}% Progress`}</span>
                          </div>

                          {/* Progressbar display */}
                          <div className="relative h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className="absolute top-0 left-0 h-full rounded-full bg-cyan-600 transition-all duration-300"
                              style={{ width: `${(currentStep + 1) * 20}%` }}
                            />
                          </div>

                          <div className="flex justify-between text-[9px] font-bold text-slate-400 tracking-wide">
                            <span className={currentStep >= 0 ? 'text-cyan-600' : ''}>Pending</span>
                            <span className={currentStep >= 1 ? 'text-cyan-600' : ''}>Processing</span>
                            <span className={currentStep >= 2 ? 'text-cyan-600' : ''}>Packed</span>
                            <span className={currentStep >= 3 ? 'text-cyan-600' : ''}>Shipped</span>
                            <span className={currentStep >= 4 ? 'text-cyan-600' : ''}>Delivered</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {showCancelBtn && (
                      <button
                        onClick={() => handleCancelOrder(order.id)}
                        disabled={cancelingId === order.id}
                        className="mt-6 w-full rounded-full bg-rose-50 border border-rose-100 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100 transition disabled:opacity-50"
                      >
                        {cancelingId === order.id ? 'Cancelling...' : 'Cancel Order'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Orders;
