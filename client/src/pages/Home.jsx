import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, ShieldCheck, Truck, Star, Sparkles } from 'lucide-react';
import { products, categories } from '../data/products';
import { useCart } from '../context/CartContext';

const Home = () => {
  const featured = products.filter((p) => p.featured);
  const { addToCart } = useCart();

  return (
    <div className="bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.15),_transparent_40%)]">
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-24">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/50 bg-amber-100/70 px-3 py-1 text-sm font-medium text-amber-900">
            <Sparkles size={16} /> Fresh from our family farms
          </div>
          <h1 className="text-4xl font-semibold leading-tight text-slate-900 sm:text-5xl lg:text-6xl">Pure Dairy, Delivered With Love.</h1>
          <p className="max-w-xl text-lg text-slate-600">Discover farm-fresh milk, butter, ghee, paneer, and more from PureDairy Farms—crafted for healthy homes and mindful kitchens.</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/products" className="rounded-full bg-amber-600 px-6 py-3 font-semibold text-white transition hover:bg-amber-700">Shop Now</Link>
            <Link to="/contact" className="rounded-full border border-slate-300 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-100">Contact Us</Link>
          </div>
        </div>
        <div className="rounded-[2rem] bg-gradient-to-br from-amber-100 via-white to-emerald-100 p-6 shadow-2xl">
          <img src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1000&q=80" alt="Dairy farm" className="h-80 w-full rounded-[1.5rem] object-cover" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-amber-700">Featured Products</p>
            <h2 className="text-2xl font-semibold text-slate-900">Most loved dairy essentials</h2>
          </div>
          <Link to="/products" className="text-sm font-semibold text-amber-700">View all</Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {featured.map((product) => (
            <div key={product.id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <img src={product.image} alt={product.name} className="mb-4 h-40 w-full rounded-2xl object-cover" />
              <div className="flex items-center justify-between text-sm text-slate-500"><span>{product.category}</span><span>⭐ {product.rating}</span></div>
              <h3 className="mt-2 text-lg font-semibold text-slate-900">{product.name}</h3>
              <p className="mt-2 text-sm text-slate-600">{product.description}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xl font-semibold text-amber-700">₹{product.price}</span>
                <button onClick={() => addToCart(product)} className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Add to Cart</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-amber-700">Categories</p>
          <h2 className="text-2xl font-semibold text-slate-900">Shop by dairy category</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.filter((category) => category !== 'All').map((category) => (
            <Link key={category} to="/products" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700"><Leaf size={20} /></div>
              <h3 className="font-semibold text-slate-900">{category}</h3>
              <p className="mt-1 text-sm text-slate-600">Pure, fresh, and trusted dairy products.</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { icon: ShieldCheck, title: 'Quality Verified', text: 'Every batch is tested for purity and freshness.' },
            { icon: Truck, title: 'Fast Delivery', text: 'Quick doorstep delivery across your city.' },
            { icon: Star, title: 'Loved by Families', text: 'Trusted by thousands of happy dairy customers.' },
          ].map((item) => (
            <div key={item.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700"><item.icon size={20} /></div>
              <h3 className="font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] bg-slate-900 px-6 py-10 text-white shadow-2xl">
          <h2 className="text-2xl font-semibold">Join our newsletter</h2>
          <p className="mt-2 max-w-2xl text-slate-300">Get weekly offers, farm stories, and new product launches directly in your inbox.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <input className="flex-1 rounded-full border border-slate-700 bg-slate-800 px-4 py-3 text-sm outline-none" placeholder="Enter your email" />
            <button className="rounded-full bg-amber-500 px-5 py-3 font-semibold text-slate-900">Subscribe <ArrowRight className="ml-2 inline" size={16} /></button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
