import React, { useState } from 'react';
import { 
  X, 
  Palette, 
  Type, 
  Image as ImageIcon, 
  Layout, 
  Sliders, 
  Monitor, 
  Smartphone, 
  RotateCcw, 
  Save, 
  Check, 
  Sparkles, 
  Upload, 
  ArrowRight,
  Eye,
  CheckCircle2,
  ChevronDown
} from 'lucide-react';
import { TemplateItem, CurrencyCode } from '../types/marketplace';
import { TEMPLATES_DATA, CONNECTED_WORKSPACES } from '../data/mockData';
import { formatCurrency } from '../utils/currency';

interface CustomizationStudioProps {
  initialTemplateId?: string;
  selectedCurrency: CurrencyCode;
  onClose: () => void;
  onPublishSuccess?: (storeName: string) => void;
}

export const CustomizationStudio: React.FC<CustomizationStudioProps> = ({
  initialTemplateId,
  selectedCurrency,
  onClose,
  onPublishSuccess,
}) => {
  const [activeTemplateId, setActiveTemplateId] = useState<string>(
    initialTemplateId || TEMPLATES_DATA[0].id
  );

  const activeTemplate = TEMPLATES_DATA.find((t) => t.id === activeTemplateId) || TEMPLATES_DATA[0];

  // Visual Customizer State
  const [storeName, setStoreName] = useState<string>('My Msme Store');
  const [headline, setHeadline] = useState<string>(
    activeTemplate.customizableOptions?.defaultHeadline || 'Quality Products Delivered To Your Doorstep'
  );
  const [subheadline, setSubheadline] = useState<string>(
    activeTemplate.customizableOptions?.defaultSubhead || 'Experience fast delivery, official warranties, and seamless local payments.'
  );
  const [brandColor, setBrandColor] = useState<string>(
    activeTemplate.customizableOptions?.defaultBrandColor || '#0F52BA'
  );
  const [accentColor, setAccentColor] = useState<string>(
    activeTemplate.customizableOptions?.accentColor || '#84CC16'
  );
  const [fontFamily, setFontFamily] = useState<string>('Plus Jakarta Sans');
  const [gridColumns, setGridColumns] = useState<number>(3);
  const [showStockBadges, setShowStockBadges] = useState<boolean>(true);
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'mobile'>('desktop');

  const [savedNotification, setSavedNotification] = useState<boolean>(false);
  const [publishedNotification, setPublishedNotification] = useState<boolean>(false);
  const [activeSidebarTab, setActiveSidebarTab] = useState<'branding' | 'colors' | 'layout' | 'typography'>('branding');

  const presetColors = [
    { label: 'MsmeBooks Blue', primary: '#0F52BA', accent: '#84CC16' },
    { label: 'Navy & Emerald', primary: '#0A3D91', accent: '#10B981' },
    { label: 'Modern Indigo', primary: '#4338CA', accent: '#A3E635' },
    { label: 'Deep Slate', primary: '#0F172A', accent: '#F59E0B' },
  ];

  const handleSaveDraft = () => {
    setSavedNotification(true);
    setTimeout(() => setSavedNotification(false), 2500);
  };

  const handlePublish = () => {
    setPublishedNotification(true);
    setTimeout(() => {
      setPublishedNotification(false);
      if (onPublishSuccess) {
        onPublishSuccess(storeName);
      }
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col animate-fade-in">
      
      {/* Studio Top Toolbar */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-3 text-white flex flex-wrap items-center justify-between gap-3 shrink-0">
        
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
            <Palette className="w-4 h-4 text-[#84CC16]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm text-white">Visual Theme Customization Studio</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-lime-400 text-slate-900 uppercase">
                Live Editor
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Customizing: <strong className="text-slate-200">{activeTemplate.title}</strong>
            </p>
          </div>
        </div>

        {/* Center: Device Mode Toggles */}
        <div className="flex items-center bg-slate-800 p-0.5 rounded-xl border border-slate-700">
          <button
            onClick={() => setDeviceMode('desktop')}
            className={`p-1.5 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              deviceMode === 'desktop' ? 'bg-[#0F52BA] text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop</span>
          </button>
          <button
            onClick={() => setDeviceMode('mobile')}
            className={`p-1.5 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              deviceMode === 'mobile' ? 'bg-[#0F52BA] text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile</span>
          </button>
        </div>

        {/* Right: Save & Publish CTAs */}
        <div className="flex items-center gap-2">
          {savedNotification && (
            <span className="text-xs text-[#84CC16] font-bold flex items-center gap-1 animate-fade-in">
              <Check className="w-3.5 h-3.5" /> Draft Saved!
            </span>
          )}

          <button
            onClick={handleSaveDraft}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>

          <button
            onClick={handlePublish}
            disabled={publishedNotification}
            className="px-4 py-1.5 bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-xs font-black rounded-xl shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
          >
            {publishedNotification ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0A3D91]" />
                <span>Publishing to Store...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-[#0A3D91]" />
                <span>Publish to MsmeBooks</span>
              </>
            )}
          </button>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            title="Exit Studio"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

      </header>

      {/* Main Studio Body: Left Sidebar Controls + Right Live Canvas */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT SIDEBAR: Customizer Settings (320px) */}
        <div className="w-80 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 overflow-y-auto">
          
          <div className="p-4 space-y-5">
            
            {/* Sidebar Navigation Tabs */}
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-xl text-slate-600 text-[11px] font-bold">
              <button
                onClick={() => setActiveSidebarTab('branding')}
                className={`py-1.5 rounded-lg text-center transition-all ${
                  activeSidebarTab === 'branding' ? 'bg-white text-[#0F52BA] shadow-xs' : 'hover:text-slate-900'
                }`}
              >
                Brand
              </button>
              <button
                onClick={() => setActiveSidebarTab('colors')}
                className={`py-1.5 rounded-lg text-center transition-all ${
                  activeSidebarTab === 'colors' ? 'bg-white text-[#0F52BA] shadow-xs' : 'hover:text-slate-900'
                }`}
              >
                Colors
              </button>
              <button
                onClick={() => setActiveSidebarTab('typography')}
                className={`py-1.5 rounded-lg text-center transition-all ${
                  activeSidebarTab === 'typography' ? 'bg-white text-[#0F52BA] shadow-xs' : 'hover:text-slate-900'
                }`}
              >
                Fonts
              </button>
              <button
                onClick={() => setActiveSidebarTab('layout')}
                className={`py-1.5 rounded-lg text-center transition-all ${
                  activeSidebarTab === 'layout' ? 'bg-white text-[#0F52BA] shadow-xs' : 'hover:text-slate-900'
                }`}
              >
                Layout
              </button>
            </div>

            {/* TAB 1: BRANDING & HEADLINES */}
            {activeSidebarTab === 'branding' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-800 block mb-1">
                    Store / Company Name
                  </label>
                  <input
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                    placeholder="e.g. Alaba Mega Supermarket"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-800 block mb-1">
                    Hero Section Headline
                  </label>
                  <textarea
                    rows={2}
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-800 block mb-1">
                    Hero Supporting Subtitle
                  </label>
                  <textarea
                    rows={3}
                    value={subheadline}
                    onChange={(e) => setSubheadline(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-800 block mb-1">
                    Store Logo Upload
                  </label>
                  <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center hover:bg-slate-50 transition-colors cursor-pointer">
                    <Upload className="w-5 h-5 text-slate-400 mx-auto mb-1" />
                    <span className="text-[11px] font-semibold text-[#0F52BA]">Upload PNG or SVG logo</span>
                    <p className="text-[10px] text-slate-400">Recommended 240x60 transparent</p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: BRAND COLORS */}
            {activeSidebarTab === 'colors' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-800 block mb-2">
                    Official Presets
                  </label>
                  <div className="space-y-2">
                    {presetColors.map((p, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setBrandColor(p.primary);
                          setAccentColor(p.accent);
                        }}
                        className="w-full p-2.5 rounded-xl border border-slate-200 hover:border-blue-400 flex items-center justify-between text-xs cursor-pointer"
                      >
                        <span className="font-semibold text-slate-800">{p.label}</span>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-4 h-4 rounded-full border border-slate-300"
                            style={{ backgroundColor: p.primary }}
                          />
                          <span
                            className="w-4 h-4 rounded-full border border-slate-300"
                            style={{ backgroundColor: p.accent }}
                          />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-800 block mb-1">
                    Primary Brand Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={brandColor}
                      onChange={(e) => setBrandColor(e.target.value)}
                      className="w-10 h-10 rounded-lg cursor-pointer border border-slate-300"
                    />
                    <input
                      type="text"
                      value={brandColor}
                      onChange={(e) => setBrandColor(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-800 block mb-1">
                    Secondary Accent Color (Lemon Green)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-10 h-10 rounded-lg cursor-pointer border border-slate-300"
                    />
                    <input
                      type="text"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-300"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: TYPOGRAPHY */}
            {activeSidebarTab === 'typography' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-800 block mb-1">
                    Typography Pairing
                  </label>
                  <div className="space-y-2">
                    {['Plus Jakarta Sans', 'Inter', 'Outfit', 'Playfair Display'].map((font) => (
                      <button
                        key={font}
                        onClick={() => setFontFamily(font)}
                        className={`w-full p-2.5 rounded-xl border text-left text-xs transition-all ${
                          fontFamily === font
                            ? 'border-[#0F52BA] bg-blue-50/80 font-bold text-[#0F52BA]'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span className="block">{font}</span>
                        <span className="text-[11px] text-slate-500 font-normal">Modern African SaaS & Commerce</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: LAYOUT & GRID */}
            {activeSidebarTab === 'layout' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-800 block mb-1">
                    Product Grid Columns
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[2, 3, 4].map((cols) => (
                      <button
                        key={cols}
                        onClick={() => setGridColumns(cols)}
                        className={`p-2 rounded-xl border text-center text-xs font-bold ${
                          gridColumns === cols
                            ? 'border-[#0F52BA] bg-blue-50 text-[#0F52BA]'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        {cols} Cols
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showStockBadges}
                      onChange={(e) => setShowStockBadges(e.target.checked)}
                      className="rounded text-[#0F52BA]"
                    />
                    <span className="text-xs font-semibold text-slate-800">
                      Show MsmeBooks POS Stock Badges
                    </span>
                  </label>
                </div>
              </div>
            )}

          </div>

          {/* Connected Workspace Status */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-600">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Target Workspace</span>
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900">{CONNECTED_WORKSPACES[0].name}</span>
              <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-1.5 py-0.5 rounded">
                Online
              </span>
            </div>
          </div>

        </div>

        {/* RIGHT CANVAS: Live Real-time Preview */}
        <div className="flex-1 bg-slate-950/80 p-4 sm:p-8 flex items-center justify-center overflow-auto">
          <div
            className={`bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all duration-300 border border-slate-700 ${
              deviceMode === 'desktop'
                ? 'w-full max-w-5xl h-full'
                : 'w-full max-w-sm h-full'
            }`}
            style={{ fontFamily }}
          >
            {/* Live Store Header with customized values */}
            <div 
              className="px-6 py-4 text-white flex items-center justify-between shadow-sm transition-colors"
              style={{ backgroundColor: brandColor }}
            >
              <div className="flex items-center gap-2">
                <div 
                  className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm text-[#0A3D91]"
                  style={{ backgroundColor: accentColor }}
                >
                  {storeName.charAt(0)}
                </div>
                <div>
                  <h4 className="font-black text-sm sm:text-base tracking-tight leading-tight">{storeName}</h4>
                  <p className="text-[10px] text-white/80">MsmeBooks Real-time Store</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="hidden sm:inline font-semibold">Home</span>
                <span className="hidden sm:inline font-semibold">Catalog</span>
                <span className="hidden sm:inline font-semibold">About Us</span>
                <span 
                  className="px-3 py-1 rounded-lg font-bold text-[#0A3D91] shadow-xs"
                  style={{ backgroundColor: accentColor }}
                >
                  Bag (0)
                </span>
              </div>
            </div>

            {/* Live Store Hero Banner */}
            <div 
              className="p-8 sm:p-12 text-white relative overflow-hidden transition-all"
              style={{
                background: `linear-gradient(135deg, ${brandColor} 0%, #0A192F 100%)`
              }}
            >
              <div className="max-w-xl">
                <span 
                  className="inline-block px-2.5 py-0.5 rounded-full font-black text-[11px] uppercase tracking-wider mb-2 text-[#0A3D91]"
                  style={{ backgroundColor: accentColor }}
                >
                  Featured Collection
                </span>
                <h2 className="text-xl sm:text-3xl font-black leading-tight">
                  {headline}
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {subheadline}
                </p>
                <button
                  className="mt-5 px-5 py-2.5 font-bold text-xs rounded-xl shadow-md text-[#0A3D91] transition-transform hover:scale-105"
                  style={{ backgroundColor: accentColor }}
                >
                  Shop Now
                </button>
              </div>
            </div>

            {/* Live Product Grid with Dynamic Columns */}
            <div className="p-6 flex-1 overflow-y-auto bg-slate-50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-900">Featured Store Items</h3>
                <span className="text-xs text-slate-500 font-mono">
                  Displaying in {selectedCurrency}
                </span>
              </div>

              <div className={`grid gap-4 ${
                gridColumns === 2 
                  ? 'grid-cols-2' 
                  : gridColumns === 3 
                  ? 'grid-cols-1 sm:grid-cols-3' 
                  : 'grid-cols-2 sm:grid-cols-4'
              }`}>
                {[1, 2, 3, 4, 5, 6].slice(0, gridColumns === 2 ? 4 : 6).map((num) => (
                  <div key={num} className="bg-white rounded-xl border border-slate-200 overflow-hidden p-3 shadow-xs flex flex-col justify-between">
                    <div className="h-28 bg-slate-100 rounded-lg overflow-hidden mb-2">
                      <img
                        src={activeTemplate.previewImages[num % activeTemplate.previewImages.length] || activeTemplate.thumbnail}
                        alt="Product item"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      {showStockBadges && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200 block mb-1">
                          ✓ In POS Stock
                        </span>
                      )}
                      <h5 className="text-xs font-bold text-slate-900">Product Edition #{num}</h5>
                      <span className="text-xs font-black text-slate-900 mt-1 block">
                        {formatCurrency(18 * num, selectedCurrency)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Store Footer */}
            <div className="bg-slate-900 text-white px-6 py-3 text-[11px] flex items-center justify-between">
              <span>© 2026 {storeName} • Powered by MsmeBooks</span>
              <span className="text-slate-400">Secure Payments Integrated</span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
