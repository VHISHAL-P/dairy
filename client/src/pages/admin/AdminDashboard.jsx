import { useState, useEffect } from 'react';
import {
    subscribeProducts,
    subscribeOrders,
    subscribeCustomers
} from '../../firebase/firebaseService';
import {
    Package,
    ShoppingCart,
    Clock,
    CheckCircle,
    AlertTriangle,
    IndianRupee,
    RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Register realtime subscriptions
        const unsubProducts = subscribeProducts((data) => setProducts(data));
        const unsubOrders = subscribeOrders((data) => setOrders(data));
        const unsubCustomers = subscribeCustomers((data) => {
            setCustomers(data);
            setLoading(false);
        });

        return () => {
            unsubProducts();
            unsubOrders();
            unsubCustomers();
        };
    }, []);

    // Compute Statistics
    const totalProducts = products.length;
    const totalOrders = orders.length;

    const pendingOrders = orders.filter(
        (o) => o.orderStatus === 'Pending' || o.orderStatus === 'Processing' || o.orderStatus === 'Packed'
    ).length;

    const completedOrders = orders.filter((o) => o.orderStatus === 'Delivered').length;
    const lowStockProducts = products.filter((p) => p.stock <= 10 && p.stock > 0).length;
    const outOfStockProducts = products.filter((p) => p.stock === 0).length;

    const revenue = orders
        .filter((o) => o.orderStatus !== 'Cancelled')
        .reduce((sum, o) => sum + (o.totalPrice || 0), 0);

    // Latest Orders (top 5)
    const recentOrders = [...orders]
        .sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))
        .slice(0, 5);

    const getOrderStatusStyle = (status) => {
        switch (status) {
            case 'Pending':
                return 'bg-amber-100 text-amber-700';
            case 'Processing':
            case 'Packed':
                return 'bg-blue-100 text-blue-700';
            case 'Shipped':
                return 'bg-purple-100 text-purple-700';
            case 'Delivered':
                return 'bg-emerald-105 text-emerald-700';
            case 'Cancelled':
            default:
                return 'bg-rose-100 text-rose-700';
        }
    };

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <RefreshCw className="animate-spin text-cyan-600" size={32} />
                <span className="ml-3 font-semibold text-slate-600">Loading Dashboard...</span>
            </div>
        );
    }

    // Cards configuration
    const statCards = [
        { title: 'Total Products', value: totalProducts, icon: Package, color: 'text-blue-600 bg-blue-50' },
        { title: 'Total Orders', value: totalOrders, icon: ShoppingCart, color: 'text-indigo-600 bg-indigo-50' },
        { title: 'Pending Orders', value: pendingOrders, icon: Clock, color: 'text-amber-600 bg-amber-50' },
        { title: 'Completed Orders', value: completedOrders, icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50' },
        { title: 'Low / Out of Stock', value: `${lowStockProducts} / ${outOfStockProducts}`, icon: AlertTriangle, color: 'text-rose-600 bg-rose-50' },
        { title: 'Total Revenue', value: `₹${revenue.toLocaleString()}`, icon: IndianRupee, color: 'text-cyan-600 bg-cyan-50' },
    ];

    return (
        <div className="space-y-8 font-sans">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 leading-tight">Dashboard Overview</h1>
                <p className="mt-1 text-slate-500 text-sm">Real-time store metrics and dairy sales performance.</p>
            </div>

            {/* Grid of stats */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {statCards.map((card, idx) => (
                    <div key={idx} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex items-center gap-5 transition hover:shadow-md">
                        <div className={`rounded-2xl p-4 ${card.color}`}>
                            <card.icon size={24} />
                        </div>
                        <div>
                            <p className="text-sm font-semibold uppercase tracking-wider text-slate-400">{card.title}</p>
                            <h3 className="text-2xl font-bold text-slate-900 mt-1">{card.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
                {/* Latest Orders table */}
                <div className="rounded-[2rem] border border-slate-250 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900 mb-4">Latest Orders</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 text-slate-400 font-semibold">
                                    <th className="pb-3 pr-2">Order ID</th>
                                    <th className="pb-3 px-2">Customer</th>
                                    <th className="pb-3 px-2">Total Amount</th>
                                    <th className="pb-3 px-2">Method</th>
                                    <th className="pb-3 pl-2">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {recentOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="py-6 text-center text-slate-400">
                                            No orders placed yet.
                                        </td>
                                    </tr>
                                ) : (
                                    recentOrders.map((order) => (
                                        <tr key={order.id} className="text-slate-700 hover:bg-slate-50 transition-colors">
                                            <td className="py-3.5 pr-2 font-mono text-xs text-cyan-600">
                                                #{String(order.id || order._id).slice(-6)}
                                            </td>
                                            <td className="py-3.5 px-2 font-medium">{order.name || 'Walk-in'}</td>
                                            <td className="py-3.5 px-2 font-medium">₹{order.totalPrice}</td>
                                            <td className="py-3.5 px-2 text-xs text-slate-500 uppercase">{order.paymentMethod}</td>
                                            <td className="py-3.5 pl-2">
                                                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${getOrderStatusStyle(order.orderStatus)}`}>
                                                    {order.orderStatus}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Recent Activities */}
                <div className="rounded-[2rem] border border-slate-250 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900 mb-4">Recent Activity</h2>
                    <div className="space-y-4">
                        {recentOrders.length === 0 && lowStockProducts === 0 ? (
                            <p className="text-sm text-slate-500 py-4 text-center">No recent activity logged.</p>
                        ) : (
                            <>
                                {/* Dynamically list low stock items */}
                                {products
                                    .filter((p) => p.stock <= 5)
                                    .map((p) => (
                                        <div key={`low-${p.id}`} className="flex items-start gap-3 border-b border-slate-50 pb-3">
                                            <span className="flex h-2 w-2 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                                            <div>
                                                <p className="text-sm text-slate-800 font-medium">
                                                    Alert: <strong>{p.name}</strong> is {p.stock === 0 ? 'out of stock' : 'running low'}!
                                                </p>
                                                <span className="text-xs text-slate-400">Stock level: {p.stock} units remaining</span>
                                            </div>
                                        </div>
                                    ))}

                                {/* Dynamically list recent placed orders */}
                                {recentOrders.map((o) => (
                                    <div key={`act-${o.id}`} className="flex items-start gap-3 border-b border-slate-50 pb-3">
                                        <span className="flex h-2 w-2 rounded-full bg-cyan-500 mt-1.5 shrink-0" />
                                        <div>
                                            <p className="text-sm text-slate-850">
                                                New order placed by <strong>{o.name || 'Customer'}</strong> for <strong>₹{o.totalPrice}</strong>.
                                            </p>
                                            <span className="text-xs text-slate-400">
                                                {new Date(o.orderDate || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
