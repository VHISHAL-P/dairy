import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
    subscribeProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    uploadProductImage
} from '../../firebase/firebaseService';
import { categories } from '../../data/products';
import { Plus, Edit2, Trash2, X, Upload, Save, Check } from 'lucide-react';
import toast from 'react-hot-toast';

const ProductManagement = () => {
    const [products, setProducts] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState('');
    const [saving, setSaving] = useState(false);

    const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm();
    const formCategory = watch('category');

    useEffect(() => {
        // Subscribe to products list in real-time
        const unsubscribe = subscribeProducts((data) => {
            setProducts(data);
        });
        return () => unsubscribe();
    }, []);

    const openAddModal = () => {
        setEditingItem(null);
        setImageFile(null);
        setImagePreview('');
        reset({ name: '', category: 'Milk', price: '', stock: '', description: '', image: '' });
        setIsModalOpen(true);
    };

    const openEditModal = (product) => {
        setEditingItem(product);
        setImageFile(null);
        setImagePreview(product.image || '');
        reset({
            name: product.name,
            category: product.category,
            price: product.price,
            stock: product.stock,
            description: product.description,
            image: product.image || ''
        });
        setIsModalOpen(true);
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            // Create local preview URL
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const onSubmit = async (data) => {
        setSaving(true);
        let imageUrl = data.image || imagePreview;

        try {
            if (imageFile) {
                toast.loading('Uploading image...', { id: 'imgUpload' });
                imageUrl = await uploadProductImage(imageFile);
                toast.success('Image uploaded successfully', { id: 'imgUpload' });
            }

            const productPayload = {
                name: data.name,
                category: data.category,
                price: Number(data.price),
                stock: Number(data.stock),
                description: data.description,
                image: imageUrl || 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=350&q=80',
            };

            if (editingItem) {
                await updateProduct(editingItem.id, productPayload);
                toast.success('Product updated successfully!');
            } else {
                await addProduct(productPayload);
                toast.success('Product added successfully!');
            }

            setIsModalOpen(false);
            reset();
        } catch (err) {
            toast.error(err.message || 'Operation failed.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`Are you sure you want to delete ${name}?`)) {
            try {
                await deleteProduct(id);
                toast.success(`${name} deleted!`);
            } catch (err) {
                toast.error('Failed to delete product.');
            }
        }
    };

    return (
        <div className="space-y-6 font-sans">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 leading-tight">Product Management</h1>
                    <p className="mt-1 text-slate-500 text-sm">Add, edit, or remove products from the catalog.</p>
                </div>
                <button
                    onClick={openAddModal}
                    className="inline-flex items-center gap-2 rounded-full bg-cyan-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-cyan-705 transition shrink-0 self-start sm:self-auto"
                >
                    <Plus size={16} />
                    Add Product
                </button>
            </div>

            {/* Grid inventory list */}
            <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead>
                            <tr className="border-b border-slate-200 text-slate-400 font-semibold uppercase tracking-wider text-xs">
                                <th className="pb-3 pr-4">Image</th>
                                <th className="pb-3 px-4">Name</th>
                                <th className="pb-3 px-4">Category</th>
                                <th className="pb-3 px-4 text-right">Price</th>
                                <th className="pb-3 px-4 text-center">Stock</th>
                                <th className="pb-3 pl-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {products.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="py-8 text-center text-slate-400 font-medium">
                                        No products found in the catalog.
                                    </td>
                                </tr>
                            ) : (
                                products.map((product) => (
                                    <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="py-4 pr-4">
                                            <img
                                                src={product.image}
                                                alt={product.name}
                                                className="h-12 w-12 rounded-xl object-cover border border-slate-100"
                                                onError={(e) => {
                                                    e.target.src = 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=150&q=80';
                                                }}
                                            />
                                        </td>
                                        <td className="py-4 px-4 font-bold text-slate-800">{product.name}</td>
                                        <td className="py-4 px-4">
                                            <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-650 text-xs">
                                                {product.category}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 text-right font-semibold text-slate-700">₹{product.price}</td>
                                        <td className="py-4 px-4 text-center">
                                            <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${product.stock === 0
                                                    ? 'bg-rose-100 text-rose-700'
                                                    : product.stock <= 10
                                                        ? 'bg-amber-100 text-amber-700'
                                                        : 'bg-emerald-100 text-emerald-700'
                                                }`}>
                                                {product.stock}
                                            </span>
                                        </td>
                                        <td className="py-4 pl-4 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    onClick={() => openEditModal(product)}
                                                    className="rounded-full p-2 text-slate-500 hover:bg-cyan-50 hover:text-cyan-600 transition"
                                                    title="Edit"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(product.id, product.name)}
                                                    className="rounded-full p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Model Dialog Form */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs overflow-y-auto">
                    <div className="w-full max-w-xl rounded-[2.5rem] bg-white p-8 shadow-2xl space-y-6">
                        <div className="flex items-center justify-between border-b pb-4">
                            <h2 className="text-xl font-bold text-slate-905">
                                {editingItem ? 'Edit Product details' : 'Add New Dairy Product'}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="rounded-full p-1.5 hover:bg-slate-100 transition">
                                <X size={18} className="text-slate-500" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                                        Product Name*
                                    </label>
                                    <input
                                        type="text"
                                        {...register('name', { required: 'Name is required' })}
                                        className="w-full rounded-full border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-cyan-500 transition"
                                        placeholder="e.g. Buffalo Milk"
                                    />
                                    {errors.name && <span className="text-xs text-rose-500 mt-1 block">{errors.name.message}</span>}
                                </div>

                                <div>
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                                        Category*
                                    </label>
                                    <select
                                        {...register('category', { required: 'Category is required' })}
                                        className="w-full rounded-full border border-slate-300 px-4 py-2.5 text-sm bg-white outline-none focus:border-cyan-500 transition"
                                    >
                                        {categories.filter(c => c !== 'All').map((cat) => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                                        Price (₹)*
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        {...register('price', { required: 'Price is required', min: { value: 1, message: 'Must be positive' } })}
                                        className="w-full rounded-full border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-cyan-500 transition"
                                        placeholder="45.00"
                                    />
                                    {errors.price && <span className="text-xs text-rose-500 mt-1 block">{errors.price.message}</span>}
                                </div>

                                <div>
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                                        Initial Stock*
                                    </label>
                                    <input
                                        type="number"
                                        {...register('stock', { required: 'Stock is required', min: { value: 0, message: 'Cannot be negative' } })}
                                        className="w-full rounded-full border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-cyan-500 transition"
                                        placeholder="25"
                                    />
                                    {errors.stock && <span className="text-xs text-rose-500 mt-1 block">{errors.stock.message}</span>}
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                                    Product Description*
                                </label>
                                <textarea
                                    rows="3"
                                    {...register('description', { required: 'Description is required' })}
                                    className="w-full rounded-2xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-cyan-500 transition"
                                    placeholder="Describe the product details..."
                                />
                                {errors.description && <span className="text-xs text-rose-500 mt-1 block">{errors.description.message}</span>}
                            </div>

                            <div>
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                                    Product Image
                                </label>
                                <div className="flex items-center gap-4">
                                    <label className="flex items-center gap-2 rounded-full border border-dashed border-slate-400 bg-slate-50 px-4 py-2.5 text-slate-655 cursor-pointer hover:bg-slate-100 transition text-sm">
                                        <Upload size={16} />
                                        <span>Upload File</span>
                                        <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                                    </label>
                                    <span className="text-xs text-slate-400">Or enter absolute image URL below</span>
                                </div>
                                <input
                                    type="text"
                                    {...register('image')}
                                    className="w-full rounded-full border border-slate-300 px-4 py-2.5 text-sm mt-2 outline-none focus:border-cyan-500 transition"
                                    placeholder="https://example.com/image.jpg"
                                    onChange={(e) => setImagePreview(e.target.value)}
                                />
                            </div>

                            {imagePreview && (
                                <div className="flex items-center gap-3 border border-slate-100 rounded-xl p-3 bg-slate-50/50">
                                    <img src={imagePreview} alt="Preview" className="h-16 w-20 rounded-lg object-cover border" />
                                    <div className="text-xs text-slate-400 truncate flex-1">Image source selected</div>
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-3 border-t pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 rounded-full bg-cyan-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-cyan-700 focus:outline-hidden disabled:opacity-50 transition"
                                >
                                    <Save size={16} />
                                    {saving ? 'Saving...' : editingItem ? 'Update Product' : 'Save Product'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductManagement;
