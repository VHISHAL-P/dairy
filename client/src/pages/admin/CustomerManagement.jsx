import { useState, useEffect } from 'react';
import { subscribeCustomers } from '../../firebase/firebaseService';
import { RefreshCw, User, Mail, Phone, MapPin } from 'lucide-react';

const CustomerManagement = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Listen to customers db updates
        const unsubscribe = subscribeCustomers((data) => {
            setCustomers(data);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <RefreshCw className="animate-spin text-cyan-600" size={32} />
                <span className="ml-3 font-semibold text-slate-650">Loading Customers...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6 font-sans">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 leading-tight">Customer Management</h1>
                <p className="mt-1 text-slate-500 text-sm">View details of registered dairy customers.</p>
            </div>

            <div className="rounded-[2rem] border border-slate-205 bg-white p-6 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead>
                            <tr className="border-b border-slate-200 text-slate-400 font-semibold uppercase tracking-wider text-xs">
                                <th className="pb-3 pr-4">User</th>
                                <th className="pb-3 px-4">Contact</th>
                                <th className="pb-3 pl-4">Delivery Address</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {customers.length === 0 ? (
                                <tr>
                                    <td colSpan="3" className="py-8 text-center text-slate-400 font-medium">
                                        No registered customers found.
                                    </td>
                                </tr>
                            ) : (
                                customers.map((cust) => (
                                    <tr key={cust.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="py-4 pr-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-50 text-cyan-600 font-bold text-sm">
                                                    {cust.name ? cust.name.charAt(0).toUpperCase() : <User size={18} />}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-805">{cust.name || 'Anonymous Customer'}</p>
                                                    <span className="inline-flex rounded-full bg-cyan-50 px-2 py-0.5 text-[10px] font-bold text-cyan-700 uppercase">
                                                        {cust.role || 'User'}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4 font-semibold text-slate-655 space-y-1">
                                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                                <Mail size={12} className="text-slate-400" />
                                                <span>{cust.email}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                                <Phone size={12} className="text-slate-400" />
                                                <span>{cust.phone || 'No phone supplied'}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 pl-4 text-slate-500 max-w-xs truncate font-medium">
                                            <div className="flex items-start gap-1.5 text-xs">
                                                <MapPin size={12} className="text-slate-400 mt-0.5 shrink-0" />
                                                <span className="line-clamp-2">{cust.address || 'No address registered'}</span>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default CustomerManagement;
