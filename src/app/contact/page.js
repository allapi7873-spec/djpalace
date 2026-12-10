'use client';
import { useState } from 'react';
import { Phone, Mail, MapPin, Send, CheckCircle, ExternalLink } from 'lucide-react';
import { BRAND } from '@/lib/brand';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="bg-[#070709] text-zinc-100 min-h-screen py-12 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold text-red-400 uppercase tracking-widest bg-red-950/60 border border-red-700/50 px-3.5 py-1 rounded-full">
            Get in Touch
          </span>
          <h1 className="text-3xl sm:text-5xl font-serif font-black text-white mt-4 mb-4">
            Contact <span className="red-gradient-text">Hotel DJ Palace</span>
          </h1>
          <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
            Need directions to Light House Baliapanda Road, room availability, or group booking assistance? Reach our reception desk 24/7.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Details Card */}
          <div className="obsidian-card rounded-3xl p-6 sm:p-8 shadow-obsidian space-y-6">
            <h2 className="text-lg font-serif font-bold text-white border-b border-red-900/40 pb-3">
              Direct Contact Channels
            </h2>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-black/50 border border-white/10">
                <MapPin className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block">Hotel Address</span>
                  <p className="text-zinc-400 mt-0.5 leading-relaxed">{BRAND.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-black/50 border border-white/10">
                <Phone className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div className="w-full">
                  <span className="font-bold text-white block mb-1.5">Phone &amp; Landline</span>
                  <div className="space-y-1.5">
                    {BRAND.phones.map((p) => (
                      <a
                        key={p.display}
                        href={p.href}
                        className="flex items-center justify-between text-red-400 font-bold hover:text-red-300 transition-colors"
                      >
                        <span>{p.display}</span>
                        <span className="text-[10px] text-zinc-500 font-normal">{p.label}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-black/50 border border-white/10">
                <Mail className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block">Email Address</span>
                  <a href={`mailto:${BRAND.email}`} className="text-zinc-300 hover:text-red-400 block mt-0.5">
                    {BRAND.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={BRAND.mapQueryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-950/60 transition-all"
              >
                <span>Open Location on Google Maps</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Inquiry Form */}
          <div className="lg:col-span-2 obsidian-card rounded-3xl p-6 sm:p-8 shadow-obsidian">
            <h2 className="text-lg font-serif font-bold text-white mb-2">
              Send us an Inquiry Message
            </h2>
            <p className="text-xs text-zinc-400 mb-6">
              Fill in your contact info and our front desk team will reach out via Call or WhatsApp shortly.
            </p>

            {submitted ? (
              <div className="p-8 text-center bg-emerald-950/40 rounded-2xl border border-emerald-700/50 space-y-3">
                <CheckCircle className="w-10 h-10 text-emerald-400 mx-auto" />
                <h3 className="text-base font-bold text-white">Message Sent Successfully!</h3>
                <p className="text-xs text-emerald-200">
                  Thank you for contacting {BRAND.name}. Our team will call you shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-zinc-300 mb-1.5">Your Full Name *</label>
                    <input
                      type="text"
                      placeholder="e.g. Ramesh Sahoo"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full p-3 bg-black/60 border border-white/10 text-white rounded-xl focus:border-red-500 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-zinc-300 mb-1.5">WhatsApp / Phone Number *</label>
                    <input
                      type="tel"
                      placeholder="+91 7008048190"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full p-3 bg-black/60 border border-white/10 text-white rounded-xl focus:border-red-500 focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-zinc-300 mb-1.5">Your Message or Query *</label>
                  <textarea
                    rows={4}
                    placeholder="Tell us about your check-in dates, room preference (Suite / Deluxe / Super Deluxe), or number of guests..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full p-3 bg-black/60 border border-white/10 text-white rounded-xl focus:border-red-500 focus:outline-none"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold text-xs shadow-lg shadow-red-950/60 flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Direct Inquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
