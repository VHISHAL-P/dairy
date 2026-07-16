import { useState, useEffect } from 'react';
import { subscribeProducts, updateProduct } from '../../firebase/firebaseService';
import { PlusCircle, MinusCircle, RefreshCw, Layers } from 'lucide-react';
import toast from 'react-hot-toast';

const StockManagement = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);

    useEffect(() => {
        // Listen to database real time updates
        const unsubscribe = subscribeProducts((data) => {
            setProducts(data);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const adjustStock = async (id, name, currentStock, delta) => {
        const nextStock = Math.max(0, currentStock + delta);
        setUpdatingId(id);
        try {
            await updateProduct(id, { stock: nextStock });
            toast.success(`Updated stock for ${name} to ${nextStock} units.`);
        } catch {
            toast.error('Failed to update stock.');
        } finally {
            setUpdatingId(null);
        }
    };

    const handleManualInput = async (id, name, inputValue) => {
        const numericVal = parseInt(inputValue, 10);
        if (isNaN(numericVal) || numericVal < 0) {
            toast.error('Please enter a valid non-negative number.');
            return;
        }
        setUpdatingId(id);
        try {
            await updateProduct(id, { stock: numericVal });
            toast.success(`Set stock for ${name} to ${numericVal} units.`);
        } catch {
            toast.error('Failed to update stock.');
        } finally {
            setUpdatingId(null);
        }
    };

    const getStockBadge = (stock) => {
        if (stock === 0) {
            return { label: 'Out of Stock', style: 'bg-rose-100 text-rose-700 border-rose-200' };
        }
        if (stock <= 10) {
            return { label: 'Low Stock', style: 'bg-amber-100 text-amber-700 border-amber-200' };
        }
        return { label: 'In Stock', style: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
    };

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <RefreshCw className="animate-spin text-cyan-600" size={32} />
                <span className="ml-3 font-semibold text-slate-655">Loading Inventory...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6 font-sans">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 leading-tight">Stock Management</h1>
                <p className="mt-1 text-slate-500 text-sm">Monitor stock status, adjust quantities, and control inventory levels.</p>
            </div>

            <div className="rounded-[2rem] border border-slate-205 bg-white p-6 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead>
                            <tr className="border-b border-slate-200 text-slate-400 font-semibold uppercase tracking-wider text-xs">
                                <th className="pb-3 pr-4">Image</th>
                                <th className="pb-3 px-4">Product Name</th>
                                <th className="pb-3 px-4">Category</th>
                                <th className="pb-3 px-4 text-center">Remaining Stock</th>
                                <th className="pb-3 px-4 text-center font-bold">Status</th>
                                <th className="pb-3 pl-4 text-center">Quick Adjust</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {products.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="py-8 text-center text-slate-400">
                                        No products available in stock.
                                    </td>
                                </tr>
                            ) : (
                                products.map((product) => {
                                    const badge = getStockBadge(product.stock);
                                    return (
                                        <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="py-4 pr-4">
                                                <img
                                                    src={product.image}
                                                    alt={product.name}
                                                    className="h-10 w-10 rounded-lg object-cover border border-slate-100"
                                                />
                                            </td>
                                            <td className="py-4 px-4 font-bold text-slate-805">{product.name}</td>
                                            <td className="py-4 px-4 text-slate-500">{product.category}</td>
                                            <td className="py-4 px-4 text-center font-semibold text-slate-700">
                                                {updatingId === product.id ? (
                                                    <RefreshCw className="animate-spin text-cyan-600 inline" size={16} />
                                                ) : (
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        defaultValue={product.stock}
                                                        onBlur={(e) => {
                                                            if (parseInt(e.target.value, 10) !== product.stock) {
                                                                handleManualInput(product.id, product.name, e.target.value);
                                                            }
                                                        }}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') {
                                                                handleManualInput(product.id, product.name, e.target.value);
                                                                e.target.blur();
                                                            }
                                                        }}
                                                        className="w-16 rounded-lg border border-slate-200 py-1 text-center font-bold text-slate-700 focus:border-cyan-500 outline-none"
                                                    />
                                                )}
                                            </td>
                                            <td className="py-4 px-4 text-center">
                                                <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${badge.style}`}>
                                                    {badge.label}
                                                </span>
                                            </td>
                                            <td className="py-4 pl-4 text-center">
                                                <div className="flex items-center justify-center gap-1">
                                                    <button
                                                        onClick={() => adjustStock(product.id, product.name, product.stock, -1)}
                                                        disabled={product.stock <= 0 || updatingId === product.id}
                                                        className="rounded-full p-1.5 text-rose-500 hover:bg-rose-50 disabled:opacity-30 transition"
                                                        title="Decrease by 1"
                                                    >
                                                        <MinusCircle size={20} />
                                                    </button>
                                                    <button
                                                        onClick={() => adjustStock(product.id, product.name, product.stock, 5)}
                                                        disabled={updatingId === product.id}
                                                        className="rounded-full p-1.5 text-emerald-500 hover:bg-emerald-50 transition"
                                                        title="Increase by 5"
                                                    >
                                                        <PlusCircle size={20} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default StockManagement;
