import React, { useMemo, useState } from 'react';
import {
  X,
  CreditCard,
  CheckCircle2,
  Truck,
  ShieldCheck,
  ArrowRight,
  Plus,
  Trash2,
  Phone,
  MessageSquareText,
  Globe,
  MapPin,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { HARDWARE_VARIANTS } from '../data/mockData';
import { useCurrency } from '../context/CurrencyContext';
import {
  ALL_WORLD_COUNTRIES,
  findCountry,
  getStatesForCountry,
  type WorldCountry,
} from '../../../partner-builder/src/data/worldCountriesAndStates';

const CUSTOM_CITY_OPTION = '__CUSTOM_CITY__';

const REGION_ORDER: WorldCountry['region'][] = [
  'Pan-Africa',
  'Europe',
  'Americas',
  'Middle East',
  'Asia-Pacific',
];

const MAJOR_CITIES_BY_STATE_KEY: Record<string, string[]> = {
  'lagos': ['Victoria Island', 'Lekki Phase 1', 'Ikeja', 'Surulere', 'Yaba', 'Ikoyi', 'Apapa', 'Ajah', 'Festac Town', 'Alaba / Trade Fair'],
  'abuja': ['Wuse II', 'Maitama', 'Garki', 'Central Business District', 'Gwarinpa', 'Asokoro', 'Jabi', 'Kubwa'],
  'rivers': ['Port Harcourt GRA', 'Trans-Amadi', 'Rumuokoro', 'Eleme', 'Bonny Island'],
  'kano': ['Kano Municipal', 'Sabon Gari', 'Fagge', 'Nassarawa', 'Bompai Industrial'],
  'oyo': ['Ibadan (Ring Road)', 'Bodija', 'Dugbe', 'Oluyole', 'Ogbomosho'],
  'ogun': ['Abeokuta', 'Ota Industrial Estate', 'Sagamu', 'Ijebu Ode', 'Mowe / Ibafo'],
  'kaduna': ['Kaduna North', 'Barnawa', 'Zaria', 'Kafanchan'],
  'anambra': ['Onitsha Main Market', 'Awka', 'Nnewi', 'Ekwulobia'],
  'enugu': ['Enugu Independence Layout', 'New Haven', 'Nsukka', '9th Mile'],
  'delta': ['Warri', 'Asaba', 'Sapele', 'Ughelli'],
  'edo': ['Benin City (GRA)', 'Ring Road / Oba Market', 'Ekpoma', 'Auchi'],
  'nairobi': ['Westlands', 'Nairobi CBD', 'Kilimani', 'Upper Hill', 'Industrial Area', 'Karen', 'Eastleigh'],
  'mombasa': ['Mombasa Island', 'Nyali', 'Bamburi', 'Changamwe', 'Likoni'],
  'kisumu': ['Kisumu CBD', 'Milimani', 'Kondele', 'Mamboleo'],
  'greater accra': ['Accra Central', 'Osu', 'East Legon', 'Airport Residential', 'Tema', 'Spintex'],
  'ashanti': ['Kumasi Central', 'Adum', 'Asokwa', 'Suame Magazine'],
  'kigali': ['Nyarugenge (CBD)', 'Gasabo (Kimihurura)', 'Kicukiro', 'Remera', 'Kacyiru'],
  'gauteng': ['Johannesburg CBD', 'Sandton', 'Rosebank', 'Midrand', 'Pretoria / Tshwane', 'Centurion'],
  'western cape': ['Cape Town CBD', 'Century City', 'Claremont', 'Stellenbosch', 'Bellville'],
  'kwazulu-natal': ['Durban CBD', 'Umhlanga', 'Pietermaritzburg', 'Pinetown'],
  'dar es salaam': ['Ilala (CBD)', 'Kinondoni', 'Masaki / Oysterbay', 'Kariakoo', 'Temeke'],
  'kampala': ['Kampala CBD', 'Kololo', 'Nakasero', 'Ntinda', 'Bugolobi'],
  'central': ['Kampala CBD', 'Entebbe', 'Mukono', 'Wakiso'],
  'cairo': ['Downtown Cairo', 'Maadi', 'Zamalek', 'New Cairo', 'Nasr City'],
  'abidjan': ['Plateau', 'Cocody', 'Marcory', 'Treichville', 'Yopougon'],
  'dakar': ['Dakar Plateau', 'Almadies', 'Mermoz', 'Pikine'],
  'greater london': ['Central London', 'Canary Wharf', 'Stratford', 'Croydon', 'Wembley'],
  'london': ['Central London', 'Canary Wharf', 'Stratford', 'Croydon', 'Wembley'],
  'england': ['London', 'Manchester', 'Birmingham', 'Leeds', 'Bristol', 'Liverpool'],
  'new york': ['Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Buffalo', 'Rochester'],
  'california': ['Los Angeles', 'San Francisco', 'San Jose', 'San Diego', 'Sacramento'],
  'texas': ['Houston', 'Dallas', 'Austin', 'San Antonio', 'Fort Worth'],
  'ontario': ['Toronto', 'Mississauga', 'Ottawa', 'Brampton', 'Hamilton'],
  'dubai': ['Downtown Dubai', 'Deira', 'Business Bay', 'Jebel Ali', 'Dubai Marina'],
  'abu dhabi': ['Abu Dhabi City', 'Al Ain', 'Khalifa City', 'Yas Island'],
};

function getCitiesForState(countryName: string, stateName: string): string[] {
  const normalized = (stateName || '').toLowerCase();
  for (const [key, cities] of Object.entries(MAJOR_CITIES_BY_STATE_KEY)) {
    if (normalized.includes(key)) {
      return cities;
    }
  }
  // Extract city hints inside parentheses e.g. "Cross River State (Calabar)" or "Abia State (Aba/Umuahia)"
  const parenMatch = stateName.match(/\(([^)]+)\)/);
  const extracted = parenMatch
    ? parenMatch[1]
        .split(/[\/,]/)
        .map((s) => s.trim())
        .filter((s) => s.length > 1 && s.toUpperCase() !== 'FCT')
    : [];
  const cleanState = stateName.replace(/\s*\([^)]*\)/g, '').replace(/\s+(State|Province|County|Region|Territory)$/i, '').trim();
  const base = [
    ...extracted,
    cleanState ? `${cleanState} City / Metro` : `${countryName} Capital City`,
    cleanState ? `${cleanState} Central Business District` : `${countryName} Central Business District`,
    cleanState ? `${cleanState} Commercial / Market Hub` : `${countryName} Commercial Hub`,
  ];
  return Array.from(new Set(base));
}

const parseNgn = (priceStr: string): number | null => {
  if (!/\d/.test(String(priceStr || ''))) return null;
  const num = parseInt(String(priceStr || '').replace(/[^0-9]/g, ''), 10);
  return Number.isNaN(num) ? null : num;
};

interface GetTerminalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GetTerminalModal: React.FC<GetTerminalModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { formatAmount } = useCurrency();
  const [selectedVariant, setSelectedVariant] = useState(1); // Standard Pay
  const [country, setCountry] = useState('Nigeria');
  const initialStates = useMemo(() => getStatesForCountry('Nigeria'), []);
  const [stateProvince, setStateProvince] = useState(initialStates[0] || 'Lagos State');
  const [city, setCity] = useState('Victoria Island');
  const [customCity, setCustomCity] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phoneNumbers, setPhoneNumbers] = useState<string[]>(['']);
  const [requirements, setRequirements] = useState('');
  const [orderSubmitted, setOrderSubmitted] = useState(false);

  const groupedCountries = useMemo(
    () =>
      REGION_ORDER.map((region) => ({
        region,
        countries: ALL_WORLD_COUNTRIES.filter((c) => c.region === region),
      })),
    []
  );

  const availableStates = useMemo(() => getStatesForCountry(country), [country]);
  const availableCities = useMemo(
    () => getCitiesForState(country, stateProvince),
    [country, stateProvince]
  );
  const selectedCountryMeta = useMemo(() => findCountry(country), [country]);

  const handleCountryChange = (nextCountry: string) => {
    setCountry(nextCountry);
    const nextStates = getStatesForCountry(nextCountry);
    const firstState = nextStates[0] || `${nextCountry} Central`;
    setStateProvince(firstState);
    const nextCities = getCitiesForState(nextCountry, firstState);
    setCity(nextCities[0] || CUSTOM_CITY_OPTION);
    setCustomCity('');
  };

  const handleStateChange = (nextState: string) => {
    setStateProvince(nextState);
    const nextCities = getCitiesForState(country, nextState);
    setCity(nextCities[0] || CUSTOM_CITY_OPTION);
    setCustomCity('');
  };

  const resolvedCity = city === CUSTOM_CITY_OPTION ? customCity.trim() || stateProvince : city;
  const deliveryDestination = `${resolvedCity}, ${stateProvince}, ${country}`;

  if (!isOpen) return null;

  const handlePhoneChange = (idx: number, value: string) => {
    setPhoneNumbers((prev) => prev.map((p, i) => (i === idx ? value : p)));
  };

  const handleAddPhone = () => {
    if (phoneNumbers.length < 4) {
      setPhoneNumbers((prev) => [...prev, '']);
    }
  };

  const handleRemovePhone = (idx: number) => {
    setPhoneNumbers((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOrderSubmitted(true);
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch {
      // Ignore confetti errors in headless browsers
    }
  };

  const handleResetAndClose = () => {
    setOrderSubmitted(false);
    setCompanyName('');
    setContactName('');
    setPhoneNumbers(['']);
    setRequirements('');
    onClose();
  };

  const formatVariantPrice = (priceStr: string): string => {
    const ngn = parseNgn(priceStr);
    return ngn === null ? priceStr : formatAmount(ngn);
  };

  const validPhones = phoneNumbers.map((p) => p.trim()).filter(Boolean);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs transition-opacity animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden relative flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0F4C81] to-[#0A2540] p-6 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white">
              <CreditCard className="w-5 h-5 text-[#84CC16]" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg">Order MsmeBooks PayTerminal</h3>
              <p className="text-xs text-slate-300">Fast dispatch across African &amp; Global business hubs</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order modal"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto">
          {orderSubmitted ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Terminal Order Confirmed!
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                Thank you, <strong>{contactName || 'Merchant'}</strong>. Our operations team serving{' '}
                <strong>{deliveryDestination}</strong> will contact you at{' '}
                <strong>{validPhones.length > 0 ? validPhones.join(', ') : '+2349158482622'}</strong>{' '}
                to finalize SIM provisioning and express delivery for your{' '}
                <strong>{HARDWARE_VARIANTS[selectedVariant].name}</strong>.
              </p>
              {requirements.trim() && (
                <div className="max-w-md mx-auto text-left bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-600 dark:text-slate-300">
                  <div className="text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Your Notes / Requirements:
                  </div>
                  <p className="whitespace-pre-line">{requirements.trim()}</p>
                </div>
              )}
              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-6 py-2.5 rounded-xl bg-[#0F4C81] hover:bg-[#0a3861] text-white font-bold text-xs cursor-pointer transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Variant Selector */}
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                  Select Hardware Model
                </label>
                <div className="grid grid-cols-2 gap-2 mt-1.5">
                  {HARDWARE_VARIANTS.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariant(idx)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedVariant === idx
                          ? 'border-[#0F4C81] bg-blue-50/70 dark:bg-blue-950/40 ring-1 ring-[#0F4C81]/30'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <p className="font-bold text-slate-900 dark:text-white text-xs">{v.name}</p>
                      <p className="text-[#0F4C81] dark:text-blue-400 font-extrabold mt-0.5">
                        {formatVariantPrice(v.price)}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Supermarket"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                    Contact Person *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Amina Bello"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                  />
                </div>
              </div>

              {/* Delivery Location: Worldwide Country -> State/Province -> City */}
              <div className="space-y-3 p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-extrabold tracking-wider text-[#0F4C81] dark:text-[#84CC16] flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5" />
                    <span>Delivery Destination (Worldwide Coverage)</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {ALL_WORLD_COUNTRIES.length} Countries
                  </span>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                    Country *
                  </label>
                  <select
                    required
                    value={country}
                    onChange={(e) => handleCountryChange(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                  >
                    {groupedCountries.map((group) => (
                      <optgroup key={group.region} label={group.region}>
                        {group.countries.map((c) => (
                          <option key={c.code} value={c.name}>
                            {c.flag} {c.name} ({c.phoneCode})
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                      State / Province *
                    </label>
                    <select
                      required
                      value={stateProvince}
                      onChange={(e) => handleStateChange(e.target.value)}
                      className="w-full mt-1 p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                    >
                      {availableStates.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#0F4C81] dark:text-[#84CC16]" />
                      <span>City / Delivery Hub *</span>
                    </label>
                    <select
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full mt-1 p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                    >
                      {availableCities.map((cName) => (
                        <option key={cName} value={cName}>
                          {cName}
                        </option>
                      ))}
                      <option value={CUSTOM_CITY_OPTION}>Other (Enter Custom City)</option>
                    </select>
                  </div>
                </div>

                {city === CUSTOM_CITY_OPTION && (
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                      Enter Your City / Town *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={`Type city or district in ${stateProvince}`}
                      value={customCity}
                      onChange={(e) => setCustomCity(e.target.value)}
                      className="w-full mt-1 p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                    />
                  </div>
                )}
              </div>

              {/* Phone Numbers (Supports Multiple Phone Numbers) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-[#0F4C81] dark:text-[#84CC16]" />
                    <span>Phone Numbers (Primary &amp; Alternate / WhatsApp) *</span>
                  </label>
                  {phoneNumbers.length < 4 && (
                    <button
                      type="button"
                      onClick={handleAddPhone}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F4C81] dark:text-[#84CC16] hover:underline cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Phone Number</span>
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {phoneNumbers.map((num, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="tel"
                        required={idx === 0}
                        placeholder={
                          idx === 0
                            ? `Primary phone number (e.g. ${selectedCountryMeta?.phoneCode || '+234'} 803 000 0000)`
                            : `Additional phone / WhatsApp #${idx + 1} (optional)`
                        }
                        value={num}
                        onChange={(e) => handlePhoneChange(idx, e.target.value)}
                        className="flex-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                      />
                      {idx > 0 && (
                        <button
                          type="button"
                          onClick={() => handleRemovePhone(idx)}
                          aria-label={`Remove phone number ${idx + 1}`}
                          className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-900 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Description / Requirements Field */}
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1 mb-1">
                  <MessageSquareText className="w-3 h-3 text-[#0F4C81] dark:text-[#84CC16]" />
                  <span>Explain / Describe What You Want (Quantity, Setup &amp; Requirements)</span>
                </label>
                <textarea
                  rows={3}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Describe or explain what you want — e.g. number of terminals, business type, branches, preferred payment gateways (Paystack/Flutterwave/M-Pesa), POS/accounting sync, or special delivery notes..."
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F4C81] resize-y"
                />
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span className="flex items-center">
                  <Truck className="w-3.5 h-3.5 mr-1 text-[#84CC16]" />
                  Free 24-hr express delivery
                </span>
                <span className="flex items-center">
                  <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                  1-Year Device Warranty
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-extrabold text-xs shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                <span>Complete Order ({formatVariantPrice(HARDWARE_VARIANTS[selectedVariant].price)})</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center text-[10px] text-slate-400">
                Or call sales directly:{' '}
                <a href="tel:+2349158482622" className="text-[#0F4C81] dark:text-blue-400 font-bold">
                  +2349158482622
                </a>{' '}
                •{' '}
                <a href="https://www.msmebooks.org" target="_blank" rel="noreferrer" className="underline">
                  www.msmebooks.org
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
