import React, { useState, useEffect, useRef } from 'react';
import {
  Camera,
  QrCode,
  Zap,
  CheckCircle2,
  AlertCircle,
  Volume2,
  VolumeX,
  Upload,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  ArrowLeft,
  Check,
  Lock,
  WifiOff,
  User,
  CreditCard,
  Building2,
  Eye,
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useNetwork } from '../context/NetworkContext';

export interface ScannedCustomerQRData {
  customerName: string;
  customerPhone?: string;
  walletProvider: string;
  accountMasked: string;
  tokenRef: string;
  authorizedMaxAmount: number;
  currency: string;
  expirySeconds: number;
  biometricVerified: boolean;
  signatureHash: string;
}

interface CustomerQrScannerProps {
  initialAmount: number;
  onCancel: () => void;
  onConfirmCharge: (data: {
    scannedData: ScannedCustomerQRData;
    chargeAmount: number;
    walletProvider: string;
  }) => void;
  isProcessing?: boolean;
}

// Preset real-world customer QR codes commonly presented at African & global POS terminals
const PRESET_CUSTOMER_QRS: Array<ScannedCustomerQRData & { label: string; logoColor: string; bgTone: string }> = [
  {
    label: 'OPay Consumer PayCode',
    logoColor: 'text-emerald-500',
    bgTone: 'bg-emerald-500/10 border-emerald-500/30',
    customerName: 'Oluwaseun Adeyemi',
    customerPhone: '+234 803 123 4567',
    walletProvider: 'OPay Digital Services',
    accountMasked: '9034 **** 118',
    tokenRef: 'OPAY-NQR-8829104',
    authorizedMaxAmount: 100000,
    currency: 'NGN',
    expirySeconds: 280,
    biometricVerified: true,
    signatureHash: 'SHA256:7f3a9e1c2d0b54...',
  },
  {
    label: 'PalmPay Scan-to-Pay QR',
    logoColor: 'text-purple-500',
    bgTone: 'bg-purple-500/10 border-purple-500/30',
    customerName: 'Chioma Grace Eze',
    customerPhone: '+234 812 998 7766',
    walletProvider: 'PalmPay Nigeria',
    accountMasked: '8129 **** 492',
    tokenRef: 'PLM-CPM-4910284',
    authorizedMaxAmount: 50000,
    currency: 'NGN',
    expirySeconds: 195,
    biometricVerified: true,
    signatureHash: 'SHA256:3b8c4f901a6e27...',
  },
  {
    label: 'NIBSS NQR Customer Barcode',
    logoColor: 'text-blue-500',
    bgTone: 'bg-blue-500/10 border-blue-500/30',
    customerName: 'Babajide Adeleke',
    customerPhone: '+234 705 443 2109',
    walletProvider: 'Interbank NQR (Zenith / Access)',
    accountMasked: '0021 **** 839',
    tokenRef: 'NIBSS-NQR-9901842',
    authorizedMaxAmount: 250000,
    currency: 'NGN',
    expirySeconds: 310,
    biometricVerified: true,
    signatureHash: 'SHA256:9d2e1b8c7a6f50...',
  },
  {
    label: 'Moniepoint Consumer QR',
    logoColor: 'text-indigo-500',
    bgTone: 'bg-indigo-500/10 border-indigo-500/30',
    customerName: 'Ibrahim Musa Dangote',
    customerPhone: '+234 802 334 5566',
    walletProvider: 'Moniepoint MFB',
    accountMasked: '5039 **** 771',
    tokenRef: 'MNP-QR-3819204',
    authorizedMaxAmount: 150000,
    currency: 'NGN',
    expirySeconds: 240,
    biometricVerified: true,
    signatureHash: 'SHA256:1a2b3c4d5e6f70...',
  },
  {
    label: 'M-Pesa East Africa QR',
    logoColor: 'text-emerald-600',
    bgTone: 'bg-emerald-600/10 border-emerald-600/30',
    customerName: 'David Mwangi Kamau',
    customerPhone: '+254 712 345 678',
    walletProvider: 'Safaricom M-Pesa',
    accountMasked: '2547 **** 678',
    tokenRef: 'MPESA-CPM-772910',
    authorizedMaxAmount: 85000,
    currency: 'KES',
    expirySeconds: 360,
    biometricVerified: true,
    signatureHash: 'SHA256:8819ab3c04d1ef...',
  },
];

export const CustomerQrScanner: React.FC<CustomerQrScannerProps> = ({
  initialAmount,
  onCancel,
  onConfirmCharge,
  isProcessing = false,
}) => {
  const { activeCurrency, formatAmount } = useCurrency();
  const { isOnline } = useNetwork();

  // Scanner UI States
  const [scannerMode, setScannerMode] = useState<'scan' | 'verified' | 'merchant_show'>('scan');
  const [activeTab, setActiveTab] = useState<'viewfinder' | 'presets' | 'manual'>('viewfinder');
  const [isTorchOn, setIsTorchOn] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [chargeAmount, setChargeAmount] = useState<number>(initialAmount);
  const [scannedData, setScannedData] = useState<ScannedCustomerQRData | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [scanPulseAnim, setScanPulseAnim] = useState(false);
  const [countdown, setCountdown] = useState<number>(180);

  // References
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Audio Beep generator using Web Audio API
  const playScanBeep = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, audioCtx.currentTime); // High-pitched POS scanner chime
      osc.frequency.exponentialRampToValueAtTime(1800, audioCtx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.13);

      // Trigger light haptic if supported
      if ('vibrate' in navigator) {
        navigator.vibrate([40, 20, 60]);
      }
    } catch {
      // AudioContext unavailable or restricted
    }
  };

  // Turn on live camera if user requests it
  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch {
      setCameraError('Camera access unavailable or declined. Using simulated optical viewfinder.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Countdown timer when on verified screen
  useEffect(() => {
    if (scannerMode !== 'verified') return;
    const interval = setInterval(() => {
      setCountdown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [scannerMode]);

  // Handle successful detection of a customer QR code
  const handleDetectedQR = (data: ScannedCustomerQRData) => {
    setScanPulseAnim(true);
    playScanBeep();

    setTimeout(() => {
      setScanPulseAnim(false);
      setScannedData(data);
      setCountdown(data.expirySeconds);
      setScannerMode('verified');
      stopCamera();
    }, 400);
  };

  // Upload or parse QR image file
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Simulate scanning uploaded customer QR voucher/barcode
    const randomPreset = PRESET_CUSTOMER_QRS[Math.floor(Math.random() * PRESET_CUSTOMER_QRS.length)];
    const uploadedData: ScannedCustomerQRData = {
      ...randomPreset,
      customerName: 'Mobile Customer (' + file.name.substring(0, 10) + ')',
      tokenRef: `UPLOAD-${Math.floor(100000 + Math.random() * 900000)}`,
    };
    handleDetectedQR(uploadedData);
  };

  // Handle Manual Code Parsing
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;

    const data: ScannedCustomerQRData = {
      customerName: 'Customer (Manual Token)',
      customerPhone: '+234 800 000 0000',
      walletProvider: 'Dynamic PayCode Rail',
      accountMasked: manualCode.length > 8 ? `${manualCode.slice(0, 4)} **** ${manualCode.slice(-3)}` : '**** 772',
      tokenRef: `TOKEN-${manualCode.trim().toUpperCase()}`,
      authorizedMaxAmount: 200000,
      currency: activeCurrency.code,
      expirySeconds: 300,
      biometricVerified: true,
      signatureHash: 'SHA256:manual_verified',
    };
    handleDetectedQR(data);
  };

  return (
    <div className="flex-1 py-1 flex flex-col justify-between h-full">
      {/* HEADER WITH SEGMENTED SWITCH */}
      <div>
        <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => {
              stopCamera();
              onCancel();
            }}
            className="p-1 text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center text-xs"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            <span>Back</span>
          </button>

          <div className="flex items-center space-x-1">
            <span className="text-xs font-black text-[#0F4C81] dark:text-blue-400">QR Engine</span>
            <span className="bg-[#84CC16] text-[#0F172A] text-[9px] font-black px-1.5 py-0.5 rounded uppercase">
              Optical
            </span>
          </div>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-1 rounded-md text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              title={soundEnabled ? 'Mute Scan Chime' : 'Enable Scan Chime'}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-600" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
            </button>
          </div>
        </div>

        {/* Dual Mode Selector: Merchant Scans Customer vs Display QR */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl mt-2 text-xs">
          <button
            onClick={() => setScannerMode('scan')}
            className={`py-1.5 px-2 rounded-lg font-bold flex items-center justify-center space-x-1.5 transition-all ${
              scannerMode === 'scan' || scannerMode === 'verified'
                ? 'bg-[#0F4C81] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span className="text-[11px]">Scan Customer QR</span>
          </button>

          <button
            onClick={() => {
              stopCamera();
              setScannerMode('merchant_show');
            }}
            className={`py-1.5 px-2 rounded-lg font-bold flex items-center justify-center space-x-1.5 transition-all ${
              scannerMode === 'merchant_show'
                ? 'bg-[#0F4C81] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span className="text-[11px]">Show Terminal QR</span>
          </button>
        </div>
      </div>

      {/* MODE 1: OPTICAL SCANNER INTERFACE (MERCHANT SCANS CUSTOMER QR) */}
      {scannerMode === 'scan' && (
        <div className="flex-1 my-2 flex flex-col justify-between">
          {/* Sub Navigation: Viewfinder vs Preset Scenarios vs Manual PayCode */}
          <div className="flex items-center justify-between px-1 mb-2 text-[10px]">
            <div className="flex space-x-1">
              <button
                onClick={() => setActiveTab('viewfinder')}
                className={`px-2 py-0.5 rounded-md font-bold ${
                  activeTab === 'viewfinder'
                    ? 'bg-blue-100 text-[#0F4C81] dark:bg-blue-950 dark:text-blue-300'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Optical Viewfinder
              </button>
              <button
                onClick={() => setActiveTab('presets')}
                className={`px-2 py-0.5 rounded-md font-bold ${
                  activeTab === 'presets'
                    ? 'bg-blue-100 text-[#0F4C81] dark:bg-blue-950 dark:text-blue-300'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Sample Customer QRs ({PRESET_CUSTOMER_QRS.length})
              </button>
              <button
                onClick={() => setActiveTab('manual')}
                className={`px-2 py-0.5 rounded-md font-bold ${
                  activeTab === 'manual'
                    ? 'bg-blue-100 text-[#0F4C81] dark:bg-blue-950 dark:text-blue-300'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Manual PayCode
              </button>
            </div>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-slate-500 hover:text-slate-800 flex items-center space-x-0.5"
              title="Upload QR code image"
            >
              <Upload className="w-3 h-3 text-[#0F4C81] dark:text-blue-400" />
              <span>Upload</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />
          </div>

          {/* TAB 1: OPTICAL VIEWFINDER & LIVE SCANNER */}
          {activeTab === 'viewfinder' && (
            <div className="flex-1 flex flex-col justify-between">
              {/* Terminal Viewfinder Camera Box */}
              <div
                className={`relative w-full aspect-4/3 rounded-2xl overflow-hidden bg-slate-950 border-2 transition-all shadow-inner flex flex-col items-center justify-center ${
                  scanPulseAnim ? 'border-emerald-400 ring-4 ring-emerald-400/50' : 'border-slate-700'
                }`}
              >
                {/* Real Live Video or Simulated Dark Room */}
                {isCameraActive ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 flex flex-col items-center justify-center p-4">
                    {/* Simulated customer holding phone screen in scanner field */}
                    <div className="relative w-28 h-36 bg-slate-800 border-2 border-slate-700 rounded-xl p-1.5 shadow-2xl flex flex-col items-center justify-between opacity-80 scale-95">
                      <div className="w-8 h-1 bg-slate-600 rounded-full mb-1"></div>
                      <div className="text-[7px] text-emerald-400 font-bold">OPay / PalmPay QR</div>

                      {/* Mock QR matrix inside customer phone */}
                      <div className="w-16 h-16 bg-white p-1 rounded-sm grid grid-cols-5 gap-0.5">
                        {Array.from({ length: 25 }).map((_, i) => (
                          <div
                            key={i}
                            className={`${i % 2 === 0 || i % 7 === 0 ? 'bg-slate-950' : 'bg-transparent'}`}
                          />
                        ))}
                      </div>

                      <div className="text-[6px] font-mono text-slate-300">Exp: 04:32 • ₦25,000</div>
                    </div>
                  </div>
                )}

                {/* Torch / Flashlight Overlay Filter */}
                {isTorchOn && (
                  <div className="absolute inset-0 bg-white/20 backdrop-brightness-125 pointer-events-none z-10"></div>
                )}

                {/* Target Focus Reticle & Corner Brackets */}
                <div className="relative z-20 w-44 h-44 flex flex-col justify-between pointer-events-none">
                  {/* Top corners */}
                  <div className="flex justify-between">
                    <div className="w-6 h-6 border-t-3 border-l-3 border-[#84CC16] rounded-tl-md"></div>
                    <div className="w-6 h-6 border-t-3 border-r-3 border-[#84CC16] rounded-tr-md"></div>
                  </div>

                  {/* Center Laser Scanning Beam */}
                  <div className="w-full flex items-center justify-center">
                    <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-[#84CC16] to-transparent shadow-[0_0_12px_#84CC16] animate-pulse"></div>
                  </div>

                  {/* Bottom corners */}
                  <div className="flex justify-between">
                    <div className="w-6 h-6 border-b-3 border-l-3 border-[#84CC16] rounded-bl-md"></div>
                    <div className="w-6 h-6 border-b-3 border-r-3 border-[#84CC16] rounded-br-md"></div>
                  </div>
                </div>

                {/* Viewfinder Top Status Pill */}
                <div className="absolute top-2 left-2 right-2 flex items-center justify-between z-30 pointer-events-auto">
                  <span className="bg-black/60 backdrop-blur-xs text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping mr-1.5"></span>
                    Optical CMOS Sensor 60 FPS
                  </span>

                  <button
                    onClick={() => setIsTorchOn(!isTorchOn)}
                    className={`px-2 py-0.5 rounded-full text-[9px] font-bold flex items-center space-x-1 ${
                      isTorchOn ? 'bg-amber-400 text-slate-950 font-black' : 'bg-black/60 text-slate-300'
                    }`}
                  >
                    <Zap className="w-2.5 h-2.5" />
                    <span>{isTorchOn ? 'Flash ON' : 'Flash'}</span>
                  </button>
                </div>

                {/* Viewfinder Bottom Prompt */}
                <div className="absolute bottom-2 inset-x-2 text-center z-30 pointer-events-none">
                  <p className="text-[10px] text-white/90 bg-black/60 backdrop-blur-xs py-0.5 px-2 rounded-full inline-block font-medium">
                    Align customer&apos;s phone QR code within target box
                  </p>
                </div>
              </div>

              {cameraError && (
                <div className="mt-1 text-[10px] text-amber-600 dark:text-amber-400 flex items-center">
                  <AlertCircle className="w-3 h-3 mr-1 shrink-0" />
                  <span>{cameraError}</span>
                </div>
              )}

              {/* Viewfinder Controls & Quick Trigger */}
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => {
                      if (isCameraActive) {
                        stopCamera();
                      } else {
                        startCamera();
                      }
                    }}
                    className="text-[10px] font-bold text-[#0F4C81] dark:text-blue-400 flex items-center hover:underline"
                  >
                    <Camera className="w-3 h-3 mr-1" />
                    <span>{isCameraActive ? 'Switch to Simulator' : 'Use Device Camera'}</span>
                  </button>

                  <span className="text-[10px] text-slate-500 font-mono">
                    Aim at customer screen
                  </span>
                </div>

                {/* Primary Action Button: Simulate Instant Scan of Customer Phone */}
                <button
                  id="btn-scan-customer-qr-trigger"
                  onClick={() => {
                    const preset = PRESET_CUSTOMER_QRS[0]; // OPay customer
                    handleDetectedQR(preset);
                  }}
                  className="w-full py-3 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-extrabold text-xs shadow-md transition-all flex items-center justify-center space-x-2 border border-lime-400"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Scan Customer OPay / PalmPay QR (₦25,000)</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: SAMPLE CUSTOMER QR SCENARIOS */}
          {activeTab === 'presets' && (
            <div className="flex-1 overflow-y-auto max-h-[260px] space-y-1.5 pr-1">
              <p className="text-[10px] text-slate-500 mb-1">
                Select a customer-presented payment QR code to simulate instant scanning:
              </p>
              {PRESET_CUSTOMER_QRS.map((preset) => (
                <button
                  key={preset.tokenRef}
                  onClick={() => handleDetectedQR(preset)}
                  className={`w-full p-2 rounded-xl text-left border flex items-center justify-between transition-all hover:scale-[1.01] ${preset.bgTone}`}
                >
                  <div className="flex items-center space-x-2">
                    <div className="p-1.5 bg-white dark:bg-slate-900 rounded-lg shadow-xs">
                      <QrCode className={`w-4 h-4 ${preset.logoColor}`} />
                    </div>
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <span className="text-[11px] font-extrabold text-slate-900 dark:text-white">
                          {preset.customerName}
                        </span>
                        <span className="text-[9px] bg-slate-200 dark:bg-slate-800 px-1 py-0.2 rounded font-mono text-slate-600 dark:text-slate-300">
                          {preset.accountMasked}
                        </span>
                      </div>
                      <p className="text-[9px] text-slate-500 font-medium">
                        {preset.walletProvider} • Ref: {preset.tokenRef}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-black text-[#0F4C81] dark:text-blue-400">
                      {preset.currency} {preset.authorizedMaxAmount.toLocaleString()}
                    </span>
                    <p className="text-[8px] text-emerald-600 font-bold flex items-center justify-end">
                      <ShieldCheck className="w-2.5 h-2.5 mr-0.5" />
                      Pre-Authorized
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* TAB 3: MANUAL PAYCODE / TOKEN INPUT */}
          {activeTab === 'manual' && (
            <form onSubmit={handleManualSubmit} className="flex-1 flex flex-col justify-between py-2">
              <div className="space-y-3">
                <div className="p-2.5 bg-blue-50 dark:bg-blue-950/30 rounded-xl border border-blue-200 dark:border-blue-900 text-[11px] text-slate-700 dark:text-slate-300">
                  <p className="font-bold text-[#0F4C81] dark:text-blue-300 mb-0.5">
                    Customer Dynamic PayCode
                  </p>
                  <p className="text-[10px] text-slate-500">
                    If customer&apos;s phone screen is cracked or camera cannot read the code, enter their 8-12 digit dynamic payment code generated in their banking app.
                  </p>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase">
                    Customer PayCode / Token
                  </label>
                  <input
                    type="text"
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                    placeholder="e.g. 8829-1049-2810"
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-sm tracking-wider font-bold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="flex flex-wrap gap-1">
                  {['8829104', '4910284', '9901842'].map((code) => (
                    <button
                      type="button"
                      key={code}
                      onClick={() => setManualCode(code)}
                      className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[10px] font-mono text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                    >
                      Fill {code}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={!manualCode.trim()}
                className="w-full py-2.5 rounded-xl bg-[#0F4C81] hover:bg-[#0B3B60] text-white font-bold text-xs shadow-sm disabled:opacity-50"
              >
                Validate Customer Code
              </button>
            </form>
          )}
        </div>
      )}

      {/* MODE 2: SCANNED CUSTOMER QR CONFIRMATION & CHARGE MODAL */}
      {scannerMode === 'verified' && scannedData && (
        <div className="flex-1 py-1 flex flex-col justify-between">
          <div>
            {/* Scanned Success Banner */}
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-emerald-900 dark:text-emerald-300">
                    Customer QR Decoded
                  </h4>
                  <p className="text-[10px] text-emerald-700 dark:text-emerald-400">
                    Token verified via {scannedData.walletProvider}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] font-mono font-bold text-amber-600 bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.5 rounded">
                  {Math.floor(countdown / 60)}:{(countdown % 60).toString().padStart(2, '0')}
                </span>
                <p className="text-[8px] text-slate-400">Token Expiry</p>
              </div>
            </div>

            {/* Customer Identity Card */}
            <div className="mt-2.5 p-3 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 shadow-xs space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700 text-xs">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-full bg-[#0F4C81]/15 text-[#0F4C81] dark:text-blue-400 flex items-center justify-center font-bold text-xs">
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="font-extrabold text-slate-900 dark:text-white text-xs">
                      {scannedData.customerName}
                    </p>
                    <p className="text-[10px] text-slate-500">{scannedData.customerPhone}</p>
                  </div>
                </div>

                <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-300">
                  {scannedData.accountMasked}
                </span>
              </div>

              {/* Security & Verification Tokens */}
              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                <div className="p-1.5 bg-slate-50 dark:bg-slate-900/60 rounded-lg">
                  <span className="text-slate-500 block">Token Ref:</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200 truncate block">
                    {scannedData.tokenRef}
                  </span>
                </div>
                <div className="p-1.5 bg-slate-50 dark:bg-slate-900/60 rounded-lg">
                  <span className="text-slate-500 block">Security:</span>
                  <span className="font-bold text-emerald-600 flex items-center">
                    <ShieldCheck className="w-3 h-3 mr-0.5" />
                    Biometric Token OK
                  </span>
                </div>
              </div>

              {/* Amount to Charge */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-slate-600 dark:text-slate-400">Amount to Charge:</span>
                  <span className="text-[10px] text-slate-500">
                    Max Auth: {scannedData.currency} {scannedData.authorizedMaxAmount.toLocaleString()}
                  </span>
                </div>

                <div className="relative">
                  <span className="absolute left-3 top-2 font-bold text-slate-400">
                    {activeCurrency.symbol}
                  </span>
                  <input
                    type="number"
                    value={chargeAmount}
                    onChange={(e) => setChargeAmount(Number(e.target.value) || 0)}
                    className="w-full pl-8 pr-3 py-1.5 text-xl font-black text-[#0F4C81] dark:text-blue-400 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700"
                  />
                </div>
              </div>
            </div>

            {/* Offline notification note if offline */}
            {!isOnline && (
              <div className="mt-2 p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[10px] text-amber-800 dark:text-amber-300 flex items-center space-x-1.5">
                <WifiOff className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>
                  <strong>Offline Mode:</strong> Cryptographic token signed offline. Will sync with {scannedData.walletProvider} upon reconnect.
                </span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="space-y-1.5 pt-2">
            <button
              id="btn-confirm-charge-customer-qr"
              onClick={() => {
                onConfirmCharge({
                  scannedData,
                  chargeAmount,
                  walletProvider: scannedData.walletProvider,
                });
              }}
              disabled={isProcessing || chargeAmount <= 0}
              className="w-full py-3.5 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-extrabold text-sm shadow-md transition-all flex items-center justify-center space-x-2 border-2 border-lime-300"
            >
              {isProcessing ? (
                <span>Authorizing Debit from Customer Wallet...</span>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  <span>
                    Charge {activeCurrency.symbol}{chargeAmount.toLocaleString()} to Customer
                  </span>
                </>
              )}
            </button>

            <button
              onClick={() => {
                setScannerMode('scan');
                setActiveTab('viewfinder');
              }}
              className="w-full py-1.5 text-slate-500 text-[11px] font-semibold hover:text-slate-800 dark:hover:text-white"
            >
              Scan Different Customer QR
            </button>
          </div>
        </div>
      )}

      {/* MODE 3: MERCHANT PRESENTS QR (CUSTOMER SCANS TERMINAL) */}
      {scannerMode === 'merchant_show' && (
        <div className="flex-1 py-2 flex flex-col justify-between text-center">
          <div>
            <h3 className="text-base font-extrabold text-[#0F4C81] dark:text-blue-400">
              Merchant Static / Dynamic QR
            </h3>
            <p className="text-[11px] text-slate-500">
              Customer scans with their bank app (NQR, OPay, Kuda, PalmPay)
            </p>

            <p className="text-2xl font-black text-slate-900 dark:text-white mt-2">
              {formatAmount(chargeAmount)}
            </p>

            {/* Generated QR Matrix */}
            <div className="my-3 flex flex-col items-center">
              <div className="p-3 bg-white rounded-2xl border-2 border-slate-200 shadow-md">
                <div className="w-36 h-36 bg-slate-950 p-2 rounded-lg grid grid-cols-6 gap-1 relative overflow-hidden">
                  {Array.from({ length: 36 }).map((_, i) => (
                    <div
                      key={i}
                      className={`rounded-xs ${
                        i % 2 === 0 || i % 5 === 0 ? 'bg-white' : 'bg-transparent'
                      }`}
                    ></div>
                  ))}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-8 h-8 rounded-md bg-[#0F4C81] flex items-center justify-center text-white text-[9px] font-black border-2 border-white">
                      M
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-[10px] text-slate-500 mt-2 font-mono">
                Paystack NQR • Settlement: VI-REG-01 • Exp: 04:59
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <button
              onClick={() => {
                const sampleCustomer = PRESET_CUSTOMER_QRS[0];
                onConfirmCharge({
                  scannedData: sampleCustomer,
                  chargeAmount,
                  walletProvider: 'Paystack NQR Push',
                });
              }}
              disabled={isProcessing}
              className="w-full py-3 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-extrabold text-xs shadow-md transition-all flex items-center justify-center space-x-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Simulate Customer Scanned & Paid</span>
            </button>

            <button
              onClick={() => setScannerMode('scan')}
              className="w-full py-1 text-slate-500 text-[11px] font-semibold hover:text-slate-800"
            >
              Switch back to Camera Scan
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
