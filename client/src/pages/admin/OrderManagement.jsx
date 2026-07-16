import { useState, useEffect } from 'react';
import { subscribeOrders, updateOrderStatus } from '../../firebase/firebaseService';
import { RefreshCw, Calendar, MapPin, Phone, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

const OrderManagement = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);

    useEffect(() => {
        // Subscribe to database orders updates
        const unsubscribe = subscribeOrders((data) => {
            setOrders(data);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const handleStatusChange = async (id, status) => {
        setUpdatingId(id);
        try {
            await updateOrderStatus(id, status);
            toast.success(`Order status updated to ${status}.`);
        } catch {
            toast.error('Failed to update order status.');
        } finally {
            setUpdatingId(null);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Pending':
                return 'bg-amber-100 text-amber-700';
            case 'Processing':
            case 'Packed':
                return 'bg-blue-105 text-blue-700';
            case 'Shipped':
                return 'bg-purple-100 text-purple-700';
            case 'Delivered':
                return 'bg-emerald-100 text-emerald-700';
            case 'Cancelled':
            default:
                return 'bg-rose-100 text-rose-700';
        }
    };

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <RefreshCw className="animate-spin text-cyan-600" size={32} />
                <span className="ml-3 font-semibold text-slate-650">Loading Orders...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6 font-sans">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 leading-tight">Order Management</h1>
                <p className="mt-1 text-slate-500 text-sm">View purchase histories and update order statuses.</p>
            </div>

            <div className="space-y-4">
                {orders.length === 0 ? (
                    <div className="rounded-[2rem] border border-slate-205 bg-white p-8 text-center text-slate-400">
                        No orders placed by customers yet.
                    </div>
                ) : (
                    orders.map((order) => (
                        <div key={order.id} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xs hover:shadow-sm transition">
                            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b pb-4">
                                <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-sm font-mono text-cyan-600 font-semibold">
                                            #{String(order.id || order._id).slice(-10)}
                                        </span>
                                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadge(order.orderStatus)}`}>
                                            {order.orderStatus}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                        <Calendar size={12} />
                                        <span>{new Date(order.orderDate).toLocaleString()}</span>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-3">
                                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                        Update Status:
                                    </span>
                                    {updatingId === order.id ? (
                                        <RefreshCw className="animate-spin text-cyan-600" size={16} />
                                    ) : (
                                        <select
                                            value={order.orderStatus}
                                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                            className="rounded-full border border-slate-250 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-700 outline-none focus:border-cyan-500"
                                        >
                                            <option value="Pending">Pending</option>
                                            <option value="Processing">Processing</option>
                                            <option value="Packed">Packed</option>
                                            <option value="Shipped">Shipped</option>
                                            <option value="Delivered">Delivered</option>
                                            <option value="Cancelled">Cancelled</option>
                                        </select>
                                    )}
                                </div>
                            </div>

                            <div className="grid gap-6 py-4 md:grid-cols-2 lg:grid-cols-3">
                                {/* Customer info */}
                                <div className="space-y-2">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Delivery Information</h4>
                                    <div className="space-y-1 text-sm text-slate-655 font-medium">
                                        <p className="font-bold text-slate-800">{order.name || 'Walk-in Customer'}</p>
                                        <div className="flex items-start gap-1.5 text-slate-500">
                                            <Phone size={14} className="mt-0.5 shrink-0" />
                                            <span>{order.phone || '+91 98765 43210'}</span>
                                        </div>
                                        <div className="flex items-start gap-1.5 text-slate-500">
                                            <MapPin size={14} className="mt-0.5 shrink-0" />
                                            <span>{order.deliveryAddress || 'Address not listed'}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Products list */}
                                <div className="space-y-2">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Items Ordered</h4>
                                    <div className="space-y-1.5 max-h-24 overflow-y-auto pr-2">
                                        {order.products?.map((prod, idx) => (
                                            <div key={idx} className="flex justify-between text-sm text-slate-600 font-medium">
                                                <span>{prod.name} <span className="text-slate-400 text-xs">× {prod.quantity}</span></span>
                                                <span>₹{prod.price * prod.quantity}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Payment info */}
                                <div className="space-y-2 flex flex-col justify-between">
                                    <div>
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-bold mb-1">Payment</h4>
                                        <div className="flex items-center gap-1.5 text-sm text-slate-600 font-medium">
                                            <CreditCard size={14} className="text-slate-400" />
                                            <span className="uppercase text-slate-700 font-bold">{order.paymentMethod}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Total Paid</span>
                                        <span className="text-xl font-bold text-slate-900">₹{order.totalPrice}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default OrderManagement;
