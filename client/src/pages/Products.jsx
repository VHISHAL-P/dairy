import { useMemo, useState, useEffect } from 'react';
import { subscribeProducts } from '../firebase/firebaseService';
import { categories } from '../data/products';
import { useCart } from '../context/CartContext';
import { Search, SlidersHorizontal, ShoppingCart, RefreshCw } from 'lucide-react';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [maxPrice, setMaxPrice] = useState(600);
  const { addToCart } = useCart();

  useEffect(() => {
    // Listen to real time updates of products
    const unsubscribe = subscribeProducts((data) => {
      setProducts(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredProducts = useMemo(() => {
    const list = products.filter((product) => {
      const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === 'All' || product.category === category;
      const matchesPrice = product.price <= maxPrice;
      return matchesSearch && matchesCategory && matchesPrice;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price; // Price Low to High
      if (sortBy === 'price-desc') return b.price - a.price; // Price High to Low
      if (sortBy === 'best-selling') return (b.rating || 4.5) - (a.rating || 4.5); // Best Selling
      return b.id - a.id; // Newest
    });
  }, [products, search, category, maxPrice, sortBy]);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <RefreshCw className="animate-spin text-cyan-600" size={32} />
        <span className="ml-3 font-semibold text-slate-655">Loading Fresh Products...</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 font-sans">
      <div className="mb-8 flex flex-col gap-4 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xs lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-600">Dairy Collection</p>
          <h1 className="text-3xl font-bold text-slate-900 leading-tight">Shop Premium Dairy</h1>
        </div>
        <div className="flex flex-col gap-3 md:flex-row">
          <label className="flex items-center gap-2 rounded-full border border-slate-250 bg-slate-50 px-4 py-2 text-slate-600">
            <Search size={16} className="text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products"
              className="bg-transparent outline-none text-sm placeholder:text-slate-400"
            />
          </label>
          <label className="flex items-center gap-2 rounded-full border border-slate-250 bg-slate-50 px-4 py-2 text-slate-600">
            <SlidersHorizontal size={16} className="text-slate-400" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-transparent outline-none text-sm text-slate-700 font-semibold"
            >
              {categories.map((categoryItem) => (
                <option key={categoryItem} value={categoryItem}>{categoryItem}</option>
              ))}
            </select>
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-full border border-slate-250 bg-slate-50 px-4 py-2 text-sm text-slate-700 font-semibold outline-none"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="best-selling">Best Selling</option>
          </select>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[0.3fr_0.7fr] items-start">
        {/* Sidebar Filters */}
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-450">Filter Options</h3>
          <div>
            <label className="text-sm font-semibold text-slate-700 flex justify-between">
              <span>Price range up to</span>
              <span className="text-cyan-600 font-bold">₹{maxPrice}</span>
            </label>
            <input
              type="range"
              min="30"
              max="600"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="mt-3 w-full accent-cyan-650"
            />
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-400 font-semibold">
              No matching dairy products found. Try adjusting filters.
            </div>
          ) : (
            filteredProducts.map((product) => {
              const isOutOfStock = product.stock === 0;

              return (
                <div key={product.id} className="group rounded-[2rem] border border-slate-200 bg-white p-5 shadow-xs transition hover:shadow-md">
                  <div className="relative overflow-hidden rounded-[1.25rem] bg-slate-100 mb-4">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-44 w-full object-cover transition duration-300 group-hover:scale-105"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=350&q=80';
                      }}
                    />
                    {isOutOfStock && (
                      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center">
                        <span className="rounded-full bg-rose-600 px-4 py-1.5 text-xs font-bold text-white uppercase tracking-wider">
                          Out of Stock
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400 font-semibold uppercase">
                    <span>{product.category}</span>
                    <span className="text-cyan-600">⭐ {product.rating || 4.5}</span>
                  </div>
                  <h3 className="mt-2 text-md font-bold text-slate-900 block truncate">{product.name}</h3>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed h-8">
                    {product.description}
                  </p>

                  {/* Stock status indicator */}
                  <div className="mt-3 flex items-center gap-1.5 text-xs font-medium">
                    <span className={`h-2.5 w-2.5 rounded-full ${isOutOfStock ? 'bg-red-500' : product.stock <= 10 ? 'bg-amber-400' : 'bg-emerald-500'
                      }`} />
                    <span className="text-slate-655 uppercase tracking-wide text-[10px]">
                      {isOutOfStock ? 'Out of Stock' : product.stock <= 10 ? `Low Stock (${product.stock})` : 'In Stock'}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-lg font-bold text-slate-900">₹{product.price}</span>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => addToCart(product)}
                      disabled={isOutOfStock}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-cyan-600 py-2.5 text-sm font-semibold text-white hover:bg-cyan-705 group-hover:bg-cyan-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition"
                    >
                      <ShoppingCart size={14} />
                      {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Products;
