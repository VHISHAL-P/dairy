import { Mail, MapPin, Phone } from 'lucide-react';

const Contact = () => (
  <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
    <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-md">
        <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-600">Contact us</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">We would love to hear from you</h1>
        <div className="mt-6 space-y-4 text-slate-600">
          <div className="flex items-center gap-3">
            <MapPin className="text-cyan-600" size={18} />
            <span>Fresh Dairy Products, Chennai, Tamil Nadu, India</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="text-cyan-600" size={18} />
            <span>+91 98765 43210</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="text-cyan-600" size={18} />
            <span>support@freshdairy.com</span>
          </div>
        </div>
      </div>
      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <input placeholder="Your Name" className="w-full rounded-full border border-slate-300 px-4 py-3 outline-none focus:border-cyan-500" />
          <input placeholder="Your Email" className="w-full rounded-full border border-slate-300 px-4 py-3 outline-none focus:border-cyan-500" />
          <textarea rows="4" placeholder="Message" className="w-full rounded-[1.25rem] border border-slate-300 px-4 py-3 outline-none focus:border-cyan-500" />
          <button className="rounded-full bg-cyan-600 px-6 py-3 font-semibold text-white hover:bg-cyan-700 transition">Send Message</button>
        </form>
      </div>
    </div>
    <div className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-4 shadow-sm">
      <iframe
        title="location"
        src="https://www.google.com/maps?q=Chennai,TamilNadu&output=embed"
        className="h-72 w-full rounded-[1.25rem] border-0"
        allowFullScreen=""
        loading="lazy"
      />
    </div>
  </div>
);

export default Contact;
