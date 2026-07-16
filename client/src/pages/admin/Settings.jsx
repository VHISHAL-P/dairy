import { useState } from 'react';
import { Save, ShieldAlert, Sparkles, Building } from 'lucide-react';
import toast from 'react-hot-toast';

const Settings = () => {
    const [storeOpen, setStoreOpen] = useState(true);
    const [shippingFee, setShippingFee] = useState(30);
    const [supportEmail, setSupportEmail] = useState('support@freshdairy.com');
    const [supportPhone, setSupportPhone] = useState('+91 98765 43210');

    const handleSave = (e) => {
        e.preventDefault();
        toast.success('App configuration settings saved successfully!');
    };

    return (
        <div className="space-y-6 font-sans">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 leading-tight">Store Settings</h1>
                <p className="mt-1 text-slate-500 text-sm">Configure shipping costs, store visibility, and contact defaults.</p>
            </div>

            <div className="max-w-2xl rounded-[2.5rem] border border-slate-205 bg-white p-8 shadow-sm">
                <form onSubmit={handleSave} className="space-y-6">
                    <div className="space-y-4">
                        <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-450">
                            <Building size={16} />
                            General Configuration
                        </h3>

                        {/* Store Status Toggle */}
                        <div className="flex items-center justify-between border-b pb-4">
                            <div>
                                <label className="text-sm font-bold text-slate-800">Accepting Orders</label>
                                <p className="text-xs text-slate-655 leading-normal">Toggle customer shopping state.</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={storeOpen}
                                    onChange={(e) => setStoreOpen(e.target.checked)}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
                            </label>
                        </div>

                        {/* Shipping fee */}
                        <div className="flex flex-col gap-1 border-b pb-4">
                            <label className="text-sm font-bold text-slate-800">Flat Shipping Fee (₹)</label>
                            <input
                                type="number"
                                value={shippingFee}
                                onChange={(e) => setShippingFee(Number(e.target.value))}
                                className="w-full max-w-xs rounded-full border border-slate-300 px-4 py-2.5 text-sm mt-1 focus:border-cyan-500 outline-none"
                            />
                            <p className="text-xs text-slate-655 leading-normal">Applied to checkouts under ₹500.</p>
                        </div>

                        {/* Contact details config */}
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                                    Customer Support Email
                                </label>
                                <input
                                    type="email"
                                    value={supportEmail}
                                    onChange={(e) => setSupportEmail(e.target.value)}
                                    className="w-full rounded-full border border-slate-300 px-4 py-2.5 text-sm focus:border-cyan-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                                    Customer Support Phone
                                </label>
                                <input
                                    type="text"
                                    value={supportPhone}
                                    onChange={(e) => setSupportPhone(e.target.value)}
                                    className="w-full rounded-full border border-slate-300 px-4 py-2.5 text-sm focus:border-cyan-500 outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-2xl bg-cyan-50 p-4 border border-cyan-100 text-cyan-800 text-xs">
                        <Sparkles size={16} className="shrink-0" />
                        <span>Updates made here affect checkout totals, invoice generation and footer tags dynamically.</span>
                    </div>

                    <div className="flex border-t pt-4">
                        <button
                            type="submit"
                            className="inline-flex items-center gap-2 rounded-full bg-cyan-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-cyan-700 transition"
                        >
                            <Save size={16} />
                            Save Configuration
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Settings;
