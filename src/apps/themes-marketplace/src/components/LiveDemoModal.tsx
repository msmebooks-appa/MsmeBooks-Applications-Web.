import React, { useState } from 'react';
import { 
  X, 
  Monitor, 
  Tablet, 
  Smartphone, 
  Download, 
  ShoppingCart, 
  Check, 
  Star, 
  Sparkles, 
  ArrowLeft, 
  Layers, 
  ShieldCheck, 
  RotateCcw,
  Palette,
  ExternalLink,
  ChevronRight,
  PhoneCall,
  MapPin,
  Calendar,
  Clock,
  Heart
} from 'lucide-react';
import { TemplateItem, CurrencyCode } from '../types/marketplace';
import { formatCurrency } from '../utils/currency';

interface LiveDemoModalProps {
  template: TemplateItem;
  selectedCurrency: CurrencyCode;
  onClose: () => void;
  onAddToCart: (template: TemplateItem) => void;
  onInstallDirect: (template: TemplateItem) => void;
  isInCart?: boolean;
}

export const LiveDemoModal: React.FC<LiveDemoModalProps> = ({
  template,
  selectedCurrency,
  onClose,
  onAddToCart,
  onInstallDirect,
  isInCart = false,
}) => {
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activePage, setActivePage] = useState<string>('home');
  const [themeColor, setThemeColor] = useState<string>('#0F52BA');
  const [demoCartCount, setDemoCartCount] = useState<number>(1);
  const [demoCartOpen, setDemoCartOpen] = useState<boolean>(false);
  const [bookingDate, setBookingDate] = useState<string>('2026-11-12');
  const [guestsCount, setGuestsCount] = useState<number>(2);

  const pages = template.demoPages && template.demoPages.length > 0 
    ? template.demoPages 
    : [
        { id: 'home', name: 'Homepage', path: '/' },
        { id: 'catalog', name: 'Catalog / Menu', path: '/catalog' },
        { id: 'detail', name: 'Detail View', path: '/detail' },
        { id: 'checkout', name: 'Checkout Demo', path: '/checkout' },
      ];

  const handleSimulatedAddToCart = () => {
    setDemoCartCount((prev) => prev + 1);
    setDemoCartOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col animate-fade-in">
      
      {/* Top Preview Control Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-2.5 text-white flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-lg">
        
        {/* Left: Template info and Back */}
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            title="Exit Live Preview"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm text-white truncate max-w-xs sm:max-w-md">
                {template.title}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#84CC16] text-[#0A3D91] uppercase">
                Interactive Sandbox
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              MsmeBooks Cloud Engine • v{template.version} • by {template.vendor.name}
            </p>
          </div>
        </div>

        {/* Center: Device Mode & Page Nav */}
        <div className="flex items-center gap-2">
          {/* Device Controls */}
          <div className="flex items-center bg-slate-800 p-0.5 rounded-xl border border-slate-700">
            <button
              onClick={() => setDeviceMode('desktop')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                deviceMode === 'desktop' ? 'bg-[#0F52BA] text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
              title="Desktop (1200px)"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Desktop</span>
            </button>
            <button
              onClick={() => setDeviceMode('tablet')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                deviceMode === 'tablet' ? 'bg-[#0F52BA] text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
              title="Tablet (768px)"
            >
              <Tablet className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Tablet</span>
            </button>
            <button
              onClick={() => setDeviceMode('mobile')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                deviceMode === 'mobile' ? 'bg-[#0F52BA] text-white shadow-xs' : 'text-slate-400 hover:text-white'
              }`}
              title="Mobile (375px)"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Mobile</span>
            </button>
          </div>

          {/* Page Switcher Tabs */}
          <div className="hidden lg:flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700 text-xs">
            {pages.map((p) => (
              <button
                key={p.id}
                onClick={() => setActivePage(p.id)}
                className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                  activePage === p.id ? 'bg-slate-700 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          {/* Color Scheme Picker */}
          <div className="hidden sm:flex items-center gap-1 bg-slate-800 px-2 py-1 rounded-xl border border-slate-700 text-xs">
            <span className="text-[10px] text-slate-400 font-bold uppercase mr-1">Theme:</span>
            <button
              onClick={() => setThemeColor('#0F52BA')}
              className={`w-4 h-4 rounded-full bg-[#0F52BA] border ${themeColor === '#0F52BA' ? 'ring-2 ring-white' : ''}`}
              title="MsmeBooks Blue"
            />
            <button
              onClick={() => setThemeColor('#059669')}
              className={`w-4 h-4 rounded-full bg-emerald-600 border ${themeColor === '#059669' ? 'ring-2 ring-white' : ''}`}
              title="Emerald Green"
            />
            <button
              onClick={() => setThemeColor('#7C3AED')}
              className={`w-4 h-4 rounded-full bg-violet-600 border ${themeColor === '#7C3AED' ? 'ring-2 ring-white' : ''}`}
              title="Royal Purple"
            />
          </div>
        </div>

        {/* Right: Installation and Cart Actions */}
        <div className="flex items-center gap-2">
          {template.isFree ? (
            <button
              onClick={() => onInstallDirect(template)}
              className="px-4 py-2 bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-xs font-black rounded-xl shadow-md flex items-center gap-1.5 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install to MsmeBooks (Free)</span>
            </button>
          ) : (
            <>
              <button
                onClick={() => onInstallDirect(template)}
                className="hidden sm:flex px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold rounded-xl border border-slate-700 items-center gap-1.5 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#84CC16]" />
                <span>Test in My Workspace</span>
              </button>
              
              <button
                onClick={() => onAddToCart(template)}
                className={`px-4 py-2 text-xs font-black rounded-xl shadow-md flex items-center gap-1.5 transition-all ${
                  isInCart
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#0F52BA] hover:bg-blue-600 text-white'
                }`}
              >
                {isInCart ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#84CC16]" />
                    <span>In Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-3.5 h-3.5 text-[#84CC16]" />
                    <span>Buy {formatCurrency(template.priceUSD, selectedCurrency)}</span>
                  </>
                )}
              </button>
            </>
          )}

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/40 text-slate-400 hover:text-white transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

      </header>

      {/* Main Preview Canvas Area */}
      <div className="flex-1 overflow-auto p-2 sm:p-6 flex justify-center bg-slate-900/90">
        <div
          className={`bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all duration-300 relative border border-slate-700 ${
            deviceMode === 'desktop'
              ? 'w-full max-w-6xl h-full'
              : deviceMode === 'tablet'
              ? 'w-full max-w-2xl h-full'
              : 'w-full max-w-sm h-full'
          }`}
        >
          {/* Simulated Mobile/Device Frame Notch if mobile */}
          {deviceMode === 'mobile' && (
            <div className="bg-slate-950 text-white px-5 py-1.5 text-[11px] font-semibold flex items-center justify-between shrink-0">
              <span>9:41</span>
              <div className="w-20 h-4 bg-slate-800 rounded-full" />
              <div className="flex items-center gap-1">
                <span>5G</span>
                <span>100%</span>
              </div>
            </div>
          )}

          {/* Storefront Navigation Bar */}
          <div 
            className="px-4 py-3 text-white flex items-center justify-between shrink-0 shadow-sm transition-colors"
            style={{ backgroundColor: themeColor }}
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center font-bold text-sm">
                {template.title.charAt(0)}
              </div>
              <div>
                <h4 className="font-extrabold text-sm tracking-tight leading-tight">{template.title}</h4>
                <p className="text-[10px] text-white/80">MsmeBooks Live Catalog Ready</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setDemoCartOpen(true)}
                className="relative p-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                {demoCartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#84CC16] text-[#0A3D91] font-black text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                    {demoCartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Sub Navigation for Mobile/Desktop Pages */}
          <div className="bg-slate-100 border-b border-slate-200 px-4 py-1.5 flex items-center justify-between text-xs text-slate-600 overflow-x-auto">
            <div className="flex items-center gap-4">
              {pages.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setActivePage(p.id)}
                  className={`font-semibold py-1 transition-colors ${
                    activePage === p.id ? 'text-[#0F52BA] font-bold border-b-2 border-[#0F52BA]' : 'hover:text-slate-900'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
              Currency: {selectedCurrency}
            </span>
          </div>

          {/* Interactive Page Body */}
          <div className="flex-1 overflow-y-auto">
            
            {/* 1. HOMEPAGE VIEW */}
            {activePage === 'home' && (
              <div>
                {/* Hero Banner with Theme Colors */}
                <div 
                  className="p-8 sm:p-12 text-white relative overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${themeColor} 0%, #0A192F 100%)`
                  }}
                >
                  <div className="max-w-2xl relative z-10">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#84CC16] text-[#0A3D91] font-bold text-xs uppercase tracking-wider mb-3">
                      {template.industry} Storefront
                    </span>
                    <h2 className="text-2xl sm:text-4xl font-extrabold leading-tight">
                      {template.customizableOptions?.defaultHeadline || template.tagline}
                    </h2>
                    <p className="mt-3 text-xs sm:text-sm text-slate-200 max-w-lg leading-relaxed">
                      {template.customizableOptions?.defaultSubhead || template.description}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <button
                        onClick={handleSimulatedAddToCart}
                        className="px-5 py-2.5 bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] font-bold text-xs rounded-xl shadow-md transition-all"
                      >
                        Explore Featured Offers
                      </button>
                      <button
                        onClick={() => setActivePage(pages[1]?.id || 'catalog')}
                        className="px-4 py-2.5 bg-white/20 hover:bg-white/30 text-white font-semibold text-xs rounded-xl transition-all"
                      >
                        Browse Full Catalog
                      </button>
                    </div>
                  </div>
                </div>

                {/* Features Highlights Row */}
                <div className="p-6 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-100 text-[#0F52BA] flex items-center justify-center font-bold">
                      ✓
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">Real-Time Inventory</p>
                      <p className="text-[11px] text-slate-500">Synced to MsmeBooks POS</p>
                    </div>
                  </div>

                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-lime-100 text-lime-800 flex items-center justify-center font-bold">
                      ⚡
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">Instant Local Payments</p>
                      <p className="text-[11px] text-slate-500">Paystack, M-Pesa & Ozow</p>
                    </div>
                  </div>

                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-indigo-100 text-indigo-800 flex items-center justify-center font-bold">
                      🛡️
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">Tax Invoicing Included</p>
                      <p className="text-[11px] text-slate-500">FIRS, KRA eTIMS & SARS</p>
                    </div>
                  </div>
                </div>

                {/* Industry-specific Interactive Demonstration */}
                {template.industry === 'Hotel & Hospitality' ? (
                  /* Hotel Booking Interface */
                  <div className="p-6 bg-white">
                    <div className="max-w-xl mx-auto bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-sm mb-6">
                      <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-[#0F52BA]" />
                        <span>Interactive Room Reservation Engine</span>
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div>
                          <label className="text-slate-500 font-semibold block mb-1">Check-in Date</label>
                          <input
                            type="date"
                            value={bookingDate}
                            onChange={(e) => setBookingDate(e.target.value)}
                            className="w-full p-2 bg-white rounded-lg border border-slate-300"
                          />
                        </div>
                        <div>
                          <label className="text-slate-500 font-semibold block mb-1">Guests</label>
                          <select
                            value={guestsCount}
                            onChange={(e) => setGuestsCount(Number(e.target.value))}
                            className="w-full p-2 bg-white rounded-lg border border-slate-300"
                          >
                            <option value={1}>1 Guest</option>
                            <option value={2}>2 Guests</option>
                            <option value={4}>4 Guests (Family)</option>
                          </select>
                        </div>
                        <div className="flex items-end">
                          <button
                            onClick={handleSimulatedAddToCart}
                            className="w-full py-2 bg-[#0F52BA] hover:bg-[#0A3D91] text-white font-bold rounded-lg text-xs"
                          >
                            Book Room
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Standard Product Catalog Grid */
                  <div className="p-6 bg-white">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">Featured Offerings & Catalog</h3>
                        <p className="text-xs text-slate-500">Click Add to Bag to simulate customer checkout</p>
                      </div>
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        In Stock (MsmeBooks Live)
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {[1, 2, 3].map((num) => (
                        <div key={num} className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden p-3 flex flex-col justify-between">
                          <div className="h-32 bg-slate-200 rounded-lg overflow-hidden mb-3">
                            <img
                              src={template.previewImages[num % template.previewImages.length] || template.thumbnail}
                              alt="Demo Product"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-[#0F52BA] uppercase">Featured Product #{num}</span>
                            <h4 className="text-xs font-bold text-slate-900 mt-0.5">
                              Premium Item Edition {num}
                            </h4>
                            <p className="text-[11px] text-slate-500 mt-1">
                              Barcode: 89012891{num} • MsmeBooks POS
                            </p>
                          </div>
                          <div className="mt-3 pt-2 border-t border-slate-200 flex items-center justify-between">
                            <span className="text-xs font-black text-slate-900">
                              {formatCurrency(24.5 * num, selectedCurrency)}
                            </span>
                            <button
                              onClick={handleSimulatedAddToCart}
                              className="px-2.5 py-1 bg-[#0F52BA] text-white font-bold text-[11px] rounded flex items-center gap-1"
                            >
                              <ShoppingCart className="w-3 h-3 text-[#84CC16]" />
                              <span>Add</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2. CATALOG / MENU VIEW */}
            {activePage !== 'home' && (
              <div className="p-6">
                <div className="mb-4">
                  <span className="text-xs font-bold text-[#0F52BA] uppercase">Interactive Sub-Page</span>
                  <h3 className="text-lg font-bold text-slate-900">
                    {pages.find((p) => p.id === activePage)?.name || 'Catalog Details'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Demonstrating multi-page routing, category filters, and checkout drawer in {template.title}.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map((item) => (
                    <div key={item} className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex gap-4">
                      <div className="w-24 h-24 bg-slate-200 rounded-lg overflow-hidden shrink-0">
                        <img
                          src={template.previewImages[item % template.previewImages.length] || template.thumbnail}
                          alt="Demo Item"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">Full Catalog Offering #{item}</h4>
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                            Optimized for mobile touchscreens and quick POS barcode checkout.
                          </p>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs font-bold text-slate-900">
                            {formatCurrency(19.99 * item, selectedCurrency)}
                          </span>
                          <button
                            onClick={handleSimulatedAddToCart}
                            className="px-2 py-1 bg-[#0F52BA] text-white text-[11px] font-bold rounded"
                          >
                            + Add to Demo
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Simulated Slide-out Demo Cart Drawer */}
          {demoCartOpen && (
            <div className="absolute inset-y-0 right-0 w-80 bg-white border-l border-slate-200 shadow-2xl p-4 flex flex-col justify-between z-20 animate-fade-in">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-1.5 font-bold text-sm text-slate-900">
                    <ShoppingCart className="w-4 h-4 text-[#0F52BA]" />
                    <span>Demo Cart ({demoCartCount})</span>
                  </div>
                  <button
                    onClick={() => setDemoCartOpen(false)}
                    className="p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="py-4 space-y-3">
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-800">Sample Catalog Item</p>
                      <p className="text-[11px] text-slate-500">Qty: {demoCartCount}</p>
                    </div>
                    <span className="font-bold text-[#0F52BA]">
                      {formatCurrency(35 * demoCartCount, selectedCurrency)}
                    </span>
                  </div>

                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800">
                    <p className="font-bold">✓ Ready for Checkout</p>
                    <p className="text-[11px] mt-0.5">
                      This cart automatically connects to Paystack, M-Pesa, Ozow, and Fawry in production!
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200">
                <button
                  onClick={() => {
                    setDemoCartOpen(false);
                    onAddToCart(template);
                  }}
                  className="w-full py-2.5 bg-[#0F52BA] hover:bg-[#0A3D91] text-white font-bold text-xs rounded-xl shadow-md"
                >
                  Buy This Theme ({formatCurrency(template.priceUSD, selectedCurrency)})
                </button>
              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
};
