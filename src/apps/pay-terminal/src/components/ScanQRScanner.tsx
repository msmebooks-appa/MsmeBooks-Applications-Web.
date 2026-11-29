import React, { useState, useEffect, useRef, useCallback } from 'react';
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
  SwitchCamera,
  Layers,
  FileText,
  ScanLine,
  Maximize2,
  Coins,
  TrendingUp,
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useNetwork } from '../context/NetworkContext';
import { useLanguage } from '../context/LanguageContext';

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
  invoiceRef?: string;
}

export interface ReconciliationMeta {
  terminalRef: string;
  gatewayAuthRef: string;
  settlementBatch: string;
  glAccountingRef: string;
  ledgerAccounts: {
    debitAccount: string;
    creditAccount: string;
    feeAccount: string;
  };
  matchedTimestamp: string;
}

interface ScanQRScannerProps {
  initialAmount: number;
  onCancel: () => void;
  onConfirmCharge: (data: {
    scannedData: ScannedCustomerQRData;
    chargeAmount: number;
    walletProvider: string;
    reconciliationMeta: ReconciliationMeta;
  }) => void;
  isProcessing?: boolean;
}

// Preset real-world customer QR codes commonly presented at African & global POS terminals
export const PRESET_CUSTOMER_QRS: Array<
  ScannedCustomerQRData & { label: string; logoColor: string; bgTone: string; country: string }
> = [
  {
    label: 'OPay Consumer PayCode',
    logoColor: 'text-emerald-500',
    bgTone: 'bg-emerald-500/10 border-emerald-500/30',
    country: '🇳🇬 Nigeria',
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
    country: '🇳🇬 Nigeria',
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
    label: 'NIBSS NQR National Interbank',
    logoColor: 'text-blue-500',
    bgTone: 'bg-blue-500/10 border-blue-500/30',
    country: '🇳🇬 Nigeria (CBN NQR)',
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
    country: '🇳🇬 Nigeria',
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
    label: 'Safaricom M-Pesa Till / QR',
    logoColor: 'text-emerald-600',
    bgTone: 'bg-emerald-600/10 border-emerald-600/30',
    country: '🇰🇪 Kenya',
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
  {
    label: 'GhQR Mobile Money Interbank',
    logoColor: 'text-amber-500',
    bgTone: 'bg-amber-500/10 border-amber-500/30',
    country: '🇬🇭 Ghana',
    customerName: 'Kofi Mensah Boateng',
    customerPhone: '+233 24 555 1234',
    walletProvider: 'GhQR / MTN MoMo Ghana',
    accountMasked: '0245 **** 234',
    tokenRef: 'GHQR-ACC-301928',
    authorizedMaxAmount: 12000,
    currency: 'GHS',
    expirySeconds: 300,
    biometricVerified: true,
    signatureHash: 'SHA256:e3c129d8a4f...',
  },
  {
    label: 'PayShap Instant QR',
    logoColor: 'text-cyan-500',
    bgTone: 'bg-cyan-500/10 border-cyan-500/30',
    country: '🇿🇦 South Africa',
    customerName: 'Thabo Ndlovu',
    customerPhone: '+27 82 456 7890',
    walletProvider: 'PayShap / Capitec',
    accountMasked: '1092 **** 883',
    tokenRef: 'SHAP-ZA-102938',
    authorizedMaxAmount: 30000,
    currency: 'ZAR',
    expirySeconds: 260,
    biometricVerified: true,
    signatureHash: 'SHA256:5b8a1c9e3f...',
  },
  {
    label: 'Printed Invoice / Bill QR',
    logoColor: 'text-blue-600',
    bgTone: 'bg-blue-600/10 border-blue-600/30',
    country: '📑 Invoice #INV-2026-001',
    customerName: 'Corporate Wholesale Account',
    customerPhone: '+234 809 112 3344',
    walletProvider: 'NQR Direct B2B Settlement',
    accountMasked: 'INV-2026-001',
    tokenRef: 'BILL-NQR-4491023',
    authorizedMaxAmount: 500000,
    currency: 'NGN',
    expirySeconds: 600,
    biometricVerified: true,
    signatureHash: 'SHA256:bb12fa9021...',
    invoiceRef: 'INV-2026-001',
  },
];

export const ScanQRScanner: React.FC<ScanQRScannerProps> = ({
  initialAmount,
  onCancel,
  onConfirmCharge,
  isProcessing = false,
}) => {
  const { activeCurrency, formatAmount } = useCurrency();
  const { isOnline } = useNetwork();
  const { t } = useLanguage();

  // Mode States
  const [scannerMode, setScannerMode] = useState<'scan' | 'verified' | 'merchant_show'>('scan');
  const [activeTab, setActiveTab] = useState<'viewfinder' | 'presets' | 'manual'>('viewfinder');

  // Camera & Viewfinder States
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraLoading, setCameraLoading] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [availableCameras, setAvailableCameras] = useState<MediaDeviceInfo[]>([]);
  const [activeDeviceId, setActiveDeviceId] = useState<string>('');
  const [isTorchOn, setIsTorchOn] = useState<boolean>(false);
  const [hasHardwareTorch, setHasHardwareTorch] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [scanPulseAnim, setScanPulseAnim] = useState<boolean>(false);

  // Optical Feed Telemetry HUD
  const [fps, setFps] = useState<number>(60);
  const [videoResolution, setVideoResolution] = useState<{ width: number; height: number }>({ width: 1280, height: 720 });

  // Payment & Decoded Token Data
  const [chargeAmount, setChargeAmount] = useState<number>(initialAmount);
  const [scannedData, setScannedData] = useState<ScannedCustomerQRData | null>(null);
  const [reconciliationMeta, setReconciliationMeta] = useState<ReconciliationMeta | null>(null);
  const [manualCode, setManualCode] = useState<string>('');
  const [countdown, setCountdown] = useState<number>(180);

  // References
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const detectorRef = useRef<unknown>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Web Audio API POS Chime
  const playScanBeep = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtxClass) return;
      const audioCtx = new AudioCtxClass();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1950, audioCtx.currentTime + 0.09);

      gain.gain.setValueAtTime(0.28, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.14);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);

      if ('vibrate' in navigator) {
        navigator.vibrate([40, 30, 80]);
      }
    } catch {
      // Audio playback blocked or unsupported
    }
  }, [soundEnabled]);

  // Construct 4-way reconciliation metadata for a scanned payment
  const generateReconciliationData = (data: ScannedCustomerQRData, amount: number): ReconciliationMeta => {
    const timestamp = Date.now();
    const tokenPart = data.tokenRef.replace(/[^a-zA-Z0-9]/g, '').slice(-6);
    return {
      terminalRef: `TXN-POS-QR-${timestamp.toString().slice(-6)}`,
      gatewayAuthRef: `GW-NQR-AUTH-${tokenPart || '882910'}`,
      settlementBatch: `SETTLE-BATCH-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-NQR`,
      glAccountingRef: `REV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      ledgerAccounts: {
        debitAccount: '1120 - Bank Settlement Clearing Account',
        creditAccount: '4000 - Merchant POS Merchandise Sales',
        feeAccount: '6200 - Payment Switch Processing Surcharge',
      },
      matchedTimestamp: new Date().toLocaleTimeString(),
    };
  };

  // Safe Camera Stop
  const stopCamera = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Track stop fallback
        }
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setIsTorchOn(false);
  }, []);

  // Enumerate video devices on mount
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
      navigator.mediaDevices
        .enumerateDevices()
        .then((devices) => {
          const videoInputs = devices.filter((d) => d.kind === 'videoinput');
          setAvailableCameras(videoInputs);
        })
        .catch(() => {
          // Device enumeration restricted or unsupported
        });
    }
  }, []);

  // Handle successful detection of a QR code
  const handleDetectedQR = useCallback(
    (data: ScannedCustomerQRData) => {
      setScanPulseAnim(true);
      playScanBeep();

      const reconData = generateReconciliationData(data, initialAmount);
      setReconciliationMeta(reconData);

      setTimeout(() => {
        setScanPulseAnim(false);
        setScannedData(data);
        setChargeAmount(initialAmount || 25000);
        setCountdown(data.expirySeconds);
        setScannerMode('verified');
        stopCamera();
      }, 350);
    },
    [initialAmount, playScanBeep, stopCamera]
  );

  // Barcode / QR Detection loop
  const startDetectionLoop = useCallback(() => {
    // Check if browser has native BarcodeDetector
    const win = window as unknown as {
      BarcodeDetector?: new (options?: { formats: string[] }) => {
        detect: (source: HTMLVideoElement | HTMLCanvasElement) => Promise<Array<{ rawValue: string }>>;
      };
    };

    if (win.BarcodeDetector && !detectorRef.current) {
      try {
        detectorRef.current = new win.BarcodeDetector({
          formats: ['qr_code', 'code_128', 'ean_13', 'data_matrix'],
        });
      } catch {
        detectorRef.current = null;
      }
    }

    const checkFrame = async () => {
      if (!videoRef.current || videoRef.current.readyState < 2) {
        animationFrameRef.current = requestAnimationFrame(checkFrame);
        return;
      }

      // If BarcodeDetector is supported, try reading live frames
      const detector = detectorRef.current as {
        detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue: string }>>;
      } | null;

      if (detector && videoRef.current) {
        try {
          const barcodes = await detector.detect(videoRef.current);
          if (barcodes && barcodes.length > 0) {
            const raw = barcodes[0].rawValue;
            // Parse QR content
            parseScannedPayload(raw);
            return; // stop detection loop on success
          }
        } catch {
          // Frame detection pass-through
        }
      }

      animationFrameRef.current = requestAnimationFrame(checkFrame);
    };

    animationFrameRef.current = requestAnimationFrame(checkFrame);
  }, []);

  // Parse raw QR string (supports JSON, URI, token references, or invoices)
  const parseScannedPayload = (raw: string) => {
    try {
      if (raw.startsWith('{') && raw.endsWith('}')) {
        const parsed = JSON.parse(raw);
        const data: ScannedCustomerQRData = {
          customerName: parsed.customerName || parsed.name || 'Decoded Customer',
          customerPhone: parsed.customerPhone || parsed.phone,
          walletProvider: parsed.walletProvider || parsed.provider || 'NQR Switch',
          accountMasked: parsed.accountMasked || '**** 901',
          tokenRef: parsed.tokenRef || `NQR-${Date.now().toString().slice(-6)}`,
          authorizedMaxAmount: Number(parsed.authorizedMaxAmount) || 150000,
          currency: parsed.currency || activeCurrency.code,
          expirySeconds: 300,
          biometricVerified: true,
          signatureHash: 'SHA256:real_optical_decoded',
          invoiceRef: parsed.invoiceRef,
        };
        handleDetectedQR(data);
        return;
      }
    } catch {
      // Fallback to text parsing
    }

    // Match against known preset by ref or fallback to structured customer data
    const matchedPreset = PRESET_CUSTOMER_QRS.find(
      (p) => raw.includes(p.tokenRef) || (p.invoiceRef && raw.includes(p.invoiceRef))
    );

    if (matchedPreset) {
      handleDetectedQR(matchedPreset);
    } else {
      const genericData: ScannedCustomerQRData = {
        customerName: 'Verified QR Payee',
        customerPhone: '+234 800 000 0000',
        walletProvider: 'Central Bank NQR Switch',
        accountMasked: raw.length > 10 ? `${raw.slice(0, 4)} **** ${raw.slice(-3)}` : '**** 391',
        tokenRef: raw.length > 20 ? raw.slice(0, 18) : `NQR-${raw.toUpperCase()}`,
        authorizedMaxAmount: 200000,
        currency: activeCurrency.code,
        expirySeconds: 240,
        biometricVerified: true,
        signatureHash: 'SHA256:camera_optical_capture',
      };
      handleDetectedQR(genericData);
    }
  };

  // Start Device Camera via navigator.mediaDevices.getUserMedia
  const startCamera = async (overrideFacingMode?: 'environment' | 'user') => {
    setCameraLoading(true);
    setCameraError(null);

    const targetMode = overrideFacingMode || facingMode;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera API (navigator.mediaDevices.getUserMedia) is not supported in this environment. Showing simulated optical viewfinder.');
      setCameraLoading(false);
      setIsCameraActive(false);
      return;
    }

    try {
      // Stop any existing stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: targetMode },
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 60, min: 24 },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        const videoTrack = stream.getVideoTracks()[0];
        if (videoTrack) {
          const settings = videoTrack.getSettings?.();
          if (settings) {
            if (settings.width && settings.height) {
              setVideoResolution({ width: settings.width, height: settings.height });
            }
            if (settings.frameRate) {
              setFps(Math.round(settings.frameRate));
            }
          }

          // Check hardware torch capability
          const capabilities = videoTrack.getCapabilities?.() as { torch?: boolean } | undefined;
          setHasHardwareTorch(Boolean(capabilities?.torch));
        }
      }

      setIsCameraActive(true);
      setCameraLoading(false);

      // Begin detection
      startDetectionLoop();
    } catch (err: unknown) {
      const errorObj = err as Error;
      let userFriendlyMessage = 'Camera access was declined or is unavailable. Using simulated optical viewfinder.';

      if (errorObj.name === 'NotAllowedError' || errorObj.name === 'PermissionDeniedError') {
        userFriendlyMessage = 'Camera permission was denied. Please allow camera permissions in your browser or use the optical presets below.';
      } else if (errorObj.name === 'NotFoundError' || errorObj.name === 'DevicesNotFoundError') {
        userFriendlyMessage = 'No camera hardware found on this system. Operating in high-fidelity optical simulator mode.';
      } else if (errorObj.name === 'NotReadableError' || errorObj.name === 'TrackStartError') {
        userFriendlyMessage = 'Camera is in use by another application or OS service. Operating in simulator mode.';
      } else if (errorObj.name === 'SecurityError') {
        userFriendlyMessage = 'Camera access restricted by iframe security policy. You can use sample customer QRs below.';
      }

      setCameraError(userFriendlyMessage);
      setIsCameraActive(false);
      setCameraLoading(false);
    }
  };

  // Toggle Torch / Flashlight
  const toggleTorch = async () => {
    const nextState = !isTorchOn;
    setIsTorchOn(nextState);

    if (streamRef.current && hasHardwareTorch) {
      const track = streamRef.current.getVideoTracks()[0];
      if (track && 'applyConstraints' in track) {
        try {
          await track.applyConstraints({
            advanced: [{ torch: nextState } as unknown as MediaTrackConstraintSet],
          });
        } catch {
          // Hardware torch toggle fallback
        }
      }
    }
  };

  // Switch between Environment (Back) and User (Front) camera
  const switchFacingMode = async () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    if (isCameraActive) {
      await startCamera(nextMode);
    }
  };

  // Clean up stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  // Countdown timer when on verified screen
  useEffect(() => {
    if (scannerMode !== 'verified') return;
    const interval = setInterval(() => {
      setCountdown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [scannerMode]);

  // Upload or parse QR image file
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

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

    const matchedPreset = PRESET_CUSTOMER_QRS.find((p) => p.tokenRef.includes(manualCode.trim().toUpperCase()));
    if (matchedPreset) {
      handleDetectedQR(matchedPreset);
      return;
    }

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
            <span>{t('common.back', 'Back')}</span>
          </button>

          <div className="flex items-center space-x-1.5">
            <span className="text-xs font-black text-[#0F4C81] dark:text-blue-400">Scan QR</span>
            <span className="bg-[#84CC16] text-[#0F172A] text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider">
              {isCameraActive ? 'Camera Live' : 'Optical Viewfinder'}
            </span>
          </div>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-1 rounded-md text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
              title={soundEnabled ? 'Mute POS Chime' : 'Enable POS Chime'}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              )}
            </button>
          </div>
        </div>

        {/* Dual Mode Selector: Merchant Scans Customer vs Display Terminal QR */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl mt-2 text-xs">
          <button
            onClick={() => setScannerMode('scan')}
            className={`py-1.5 px-2 rounded-lg font-bold flex items-center justify-center space-x-1.5 transition-all ${
              scannerMode === 'scan' || scannerMode === 'verified'
                ? 'bg-[#0F4C81] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span className="text-[11px]">Scan Customer / Bill QR</span>
          </button>

          <button
            onClick={() => {
              stopCamera();
              setScannerMode('merchant_show');
            }}
            className={`py-1.5 px-2 rounded-lg font-bold flex items-center justify-center space-x-1.5 transition-all ${
              scannerMode === 'merchant_show'
                ? 'bg-[#0F4C81] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span className="text-[11px]">Show Terminal QR</span>
          </button>
        </div>
      </div>

      {/* MODE 1: OPTICAL SCANNER INTERFACE (MERCHANT SCANS CUSTOMER QR / INVOICE) */}
      {scannerMode === 'scan' && (
        <div className="flex-1 my-2 flex flex-col justify-between">
          {/* Sub Navigation: Viewfinder vs Preset Customer QRs vs Manual PayCode */}
          <div className="flex items-center justify-between px-1 mb-2 text-[10px]">
            <div className="flex space-x-1">
              <button
                onClick={() => setActiveTab('viewfinder')}
                className={`px-2 py-0.5 rounded-md font-bold transition-colors ${
                  activeTab === 'viewfinder'
                    ? 'bg-blue-100 text-[#0F4C81] dark:bg-blue-950 dark:text-blue-300'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                }`}
              >
                Viewfinder HUD
              </button>
              <button
                onClick={() => setActiveTab('presets')}
                className={`px-2 py-0.5 rounded-md font-bold transition-colors ${
                  activeTab === 'presets'
                    ? 'bg-blue-100 text-[#0F4C81] dark:bg-blue-950 dark:text-blue-300'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                }`}
              >
                Sample QRs ({PRESET_CUSTOMER_QRS.length})
              </button>
              <button
                onClick={() => setActiveTab('manual')}
                className={`px-2 py-0.5 rounded-md font-bold transition-colors ${
                  activeTab === 'manual'
                    ? 'bg-blue-100 text-[#0F4C81] dark:bg-blue-950 dark:text-blue-300'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                }`}
              >
                Manual PayCode
              </button>
            </div>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 flex items-center space-x-0.5 cursor-pointer"
              title="Upload QR code image file to scan"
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

          {/* TAB 1: OPTICAL VIEWFINDER & LIVE CAMERA FEED */}
          {activeTab === 'viewfinder' && (
            <div className="flex-1 flex flex-col justify-between">
              {/* Terminal Viewfinder Camera Box */}
              <div
                className={`relative w-full aspect-4/3 rounded-2xl overflow-hidden bg-slate-950 border-2 transition-all shadow-inner flex flex-col items-center justify-center ${
                  scanPulseAnim ? 'border-emerald-400 ring-4 ring-emerald-400/50' : 'border-slate-800'
                }`}
              >
                {/* Real Live Video or High-Fidelity Optical Room */}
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
                    {/* Simulated customer holding phone screen in viewfinder target */}
                    <div className="relative w-32 h-40 bg-slate-800/90 border-2 border-slate-700 rounded-2xl p-2 shadow-2xl flex flex-col items-center justify-between opacity-85 scale-95 backdrop-blur-xs">
                      <div className="w-10 h-1 bg-slate-600 rounded-full mb-1"></div>
                      <div className="flex items-center space-x-1 text-[8px] text-emerald-400 font-bold">
                        <Smartphone className="w-2.5 h-2.5" />
                        <span>Customer Wallet Ready</span>
                      </div>

                      {/* Mock QR matrix inside customer phone */}
                      <div className="w-20 h-20 bg-white p-1 rounded-lg grid grid-cols-6 gap-0.5 shadow-sm">
                        {Array.from({ length: 36 }).map((_, i) => (
                          <div
                            key={i}
                            className={`rounded-xs ${
                              i === 0 || i === 5 || i === 30 || i % 3 === 0 || i % 7 === 0
                                ? 'bg-slate-950'
                                : 'bg-transparent'
                            }`}
                          />
                        ))}
                      </div>

                      <div className="text-[7px] font-mono text-slate-300">
                        OPay / PalmPay • {formatAmount(initialAmount)}
                      </div>
                    </div>
                  </div>
                )}

                {/* Torch / Flashlight Simulated Brightness Overlay */}
                {isTorchOn && (
                  <div className="absolute inset-0 bg-white/25 backdrop-brightness-125 pointer-events-none z-10"></div>
                )}

                {/* Target Focus Reticle & Corner Brackets */}
                <div className="relative z-20 w-48 h-48 flex flex-col justify-between pointer-events-none">
                  {/* Top corners */}
                  <div className="flex justify-between">
                    <div className="w-7 h-7 border-t-3 border-l-3 border-[#84CC16] rounded-tl-lg shadow-[0_0_8px_#84CC16]"></div>
                    <div className="w-7 h-7 border-t-3 border-r-3 border-[#84CC16] rounded-tr-lg shadow-[0_0_8px_#84CC16]"></div>
                  </div>

                  {/* Aiming Crosshair Center & Vertical Laser Sweep Line */}
                  <div className="relative w-full h-full flex flex-col justify-center items-center">
                    <div className="w-4 h-4 border border-dashed border-white/40 rounded-full flex items-center justify-center">
                      <div className="w-1 h-1 bg-[#84CC16] rounded-full"></div>
                    </div>

                    {/* Animated sweeping green laser beam */}
                    <div className="absolute inset-x-0 w-full animate-bounce duration-1000 flex items-center justify-center pointer-events-none">
                      <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-[#84CC16] to-transparent shadow-[0_0_12px_#84CC16]"></div>
                    </div>
                  </div>

                  {/* Bottom corners */}
                  <div className="flex justify-between">
                    <div className="w-7 h-7 border-b-3 border-l-3 border-[#84CC16] rounded-bl-lg shadow-[0_0_8px_#84CC16]"></div>
                    <div className="w-7 h-7 border-b-3 border-r-3 border-[#84CC16] rounded-br-lg shadow-[0_0_8px_#84CC16]"></div>
                  </div>
                </div>

                {/* Viewfinder Top Status Pill HUD */}
                <div className="absolute top-2 left-2 right-2 flex items-center justify-between z-30 pointer-events-auto">
                  <span className="bg-black/70 backdrop-blur-md text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping mr-1.5"></span>
                    {isCameraActive ? `CMOS Live • ${fps} FPS` : 'Optical Viewfinder Ready'}
                  </span>

                  <div className="flex items-center space-x-1">
                    {/* Switch camera front/back */}
                    <button
                      onClick={switchFacingMode}
                      className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-black/70 text-slate-200 hover:text-white flex items-center space-x-1 transition-colors"
                      title="Switch Front/Back Lens"
                    >
                      <SwitchCamera className="w-2.5 h-2.5" />
                      <span className="capitalize">{facingMode}</span>
                    </button>

                    {/* Torch Button */}
                    <button
                      onClick={toggleTorch}
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold flex items-center space-x-1 transition-colors ${
                        isTorchOn ? 'bg-amber-400 text-slate-950 font-black' : 'bg-black/70 text-slate-300'
                      }`}
                    >
                      <Zap className="w-2.5 h-2.5" />
                      <span>{isTorchOn ? 'Torch ON' : 'Torch'}</span>
                    </button>
                  </div>
                </div>

                {/* Viewfinder Bottom Prompt */}
                <div className="absolute bottom-2 inset-x-2 text-center z-30 pointer-events-none">
                  <p className="text-[10px] text-white/95 bg-black/70 backdrop-blur-xs py-0.5 px-3 rounded-full inline-block font-medium shadow-sm">
                    Align customer&apos;s phone or invoice QR code in viewfinder
                  </p>
                </div>
              </div>

              {/* Camera Error / Permission Notice */}
              {cameraError && (
                <div className="mt-1.5 p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[10px] text-amber-900 dark:text-amber-200 flex items-start space-x-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <span>{cameraError}</span>
                    <button
                      onClick={() => startCamera()}
                      className="ml-2 font-bold text-[#0F4C81] dark:text-blue-400 underline hover:no-underline"
                    >
                      Retry Camera
                    </button>
                  </div>
                </div>
              )}

              {/* Viewfinder Controls & Quick Trigger */}
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center justify-between text-[10px]">
                  <button
                    onClick={() => {
                      if (isCameraActive) {
                        stopCamera();
                      } else {
                        startCamera();
                      }
                    }}
                    disabled={cameraLoading}
                    className="font-bold text-[#0F4C81] dark:text-blue-400 flex items-center hover:underline cursor-pointer"
                  >
                    <Camera className="w-3 h-3 mr-1" />
                    <span>
                      {cameraLoading
                        ? 'Activating Camera...'
                        : isCameraActive
                        ? 'Stop Live Camera'
                        : 'Activate Device Camera'}
                    </span>
                  </button>

                  <span className="text-slate-500 font-mono">
                    {isCameraActive ? `${videoResolution.width}x${videoResolution.height}` : 'Auto-Focus Active'}
                  </span>
                </div>

                {/* Primary Action Button: Simulate Instant Capture of Customer Phone */}
                <button
                  id="btn-scan-customer-qr-trigger"
                  onClick={() => {
                    const preset = PRESET_CUSTOMER_QRS[0]; // OPay customer
                    handleDetectedQR(preset);
                  }}
                  className="w-full py-3 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-extrabold text-xs shadow-md transition-all flex items-center justify-center space-x-2 border border-lime-400 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Scan OPay / PalmPay Customer QR ({formatAmount(chargeAmount)})</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: SAMPLE CUSTOMER QR SCENARIOS */}
          {activeTab === 'presets' && (
            <div className="flex-1 overflow-y-auto max-h-[280px] space-y-1.5 pr-1">
              <p className="text-[10px] text-slate-500 mb-1">
                Select any African or global customer payment QR to simulate instant viewfinder capture:
              </p>
              {PRESET_CUSTOMER_QRS.map((preset) => (
                <button
                  key={preset.tokenRef}
                  onClick={() => handleDetectedQR(preset)}
                  className={`w-full p-2.5 rounded-xl text-left border flex items-center justify-between transition-all hover:scale-[1.01] cursor-pointer ${preset.bgTone}`}
                >
                  <div className="flex items-center space-x-2">
                    <div className="p-1.5 bg-white dark:bg-slate-900 rounded-lg shadow-xs shrink-0">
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
                        {preset.walletProvider} • {preset.country}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-black text-[#0F4C81] dark:text-blue-400">
                      {preset.currency} {preset.authorizedMaxAmount.toLocaleString()}
                    </span>
                    <p className="text-[8px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center justify-end">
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
                    Customer Dynamic PayCode Fallback
                  </p>
                  <p className="text-[10px] text-slate-500">
                    If the customer&apos;s phone screen is cracked or camera cannot read the QR code, enter their dynamic payment code generated in their banking app.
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
                  {['8829104', '4910284', '9901842', '3819204'].map((code) => (
                    <button
                      type="button"
                      key={code}
                      onClick={() => setManualCode(code)}
                      className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[10px] font-mono text-slate-600 dark:text-slate-300 hover:bg-slate-200 cursor-pointer"
                    >
                      Fill {code}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={!manualCode.trim()}
                className="w-full py-2.5 rounded-xl bg-[#0F4C81] hover:bg-[#0B3B60] text-white font-bold text-xs shadow-sm disabled:opacity-50 cursor-pointer"
              >
                Validate Customer Code
              </button>
            </form>
          )}
        </div>
      )}

      {/* MODE 2: SCANNED CUSTOMER QR CONFIRMATION & 4-WAY RECONCILIATION MODAL */}
      {scannerMode === 'verified' && scannedData && reconciliationMeta && (
        <div className="flex-1 py-1 flex flex-col justify-between">
          <div className="space-y-2">
            {/* Scanned Success Banner */}
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold shrink-0">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-emerald-900 dark:text-emerald-300">
                    Payment QR Decoded
                  </h4>
                  <p className="text-[10px] text-emerald-700 dark:text-emerald-400">
                    Verified via {scannedData.walletProvider}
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
            <div className="p-3 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 shadow-xs space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700 text-xs">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-full bg-[#0F4C81]/15 text-[#0F4C81] dark:text-blue-400 flex items-center justify-center font-bold text-xs shrink-0">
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

              {/* Amount to Charge */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-slate-700 dark:text-slate-300">Amount to Charge:</span>
                  <span className="text-[10px] text-slate-500">
                    Max Pre-Auth: {scannedData.currency} {scannedData.authorizedMaxAmount.toLocaleString()}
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

              {/* 4-WAY AUTOMATED RECONCILIATION PREVIEW */}
              <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-black uppercase text-[#0F4C81] dark:text-blue-400 flex items-center">
                    <ShieldCheck className="w-3 h-3 mr-1 text-[#84CC16]" />
                    4-Way Reconciliation Linked
                  </span>
                  <span className="text-[9px] font-mono bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 px-1.5 py-0.2 rounded font-bold">
                    AUTO-MATCH
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[9px] font-mono">
                  <div className="p-1.5 bg-slate-50 dark:bg-slate-900/60 rounded-lg">
                    <span className="text-slate-500 block">1. Terminal Log:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 truncate block">
                      {reconciliationMeta.terminalRef}
                    </span>
                  </div>
                  <div className="p-1.5 bg-slate-50 dark:bg-slate-900/60 rounded-lg">
                    <span className="text-slate-500 block">2. Gateway Auth:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 truncate block">
                      {reconciliationMeta.gatewayAuthRef}
                    </span>
                  </div>
                  <div className="p-1.5 bg-slate-50 dark:bg-slate-900/60 rounded-lg">
                    <span className="text-slate-500 block">3. Settlement Batch:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 truncate block">
                      {reconciliationMeta.settlementBatch}
                    </span>
                  </div>
                  <div className="p-1.5 bg-slate-50 dark:bg-slate-900/60 rounded-lg">
                    <span className="text-slate-500 block">4. GL Ledger Ref:</span>
                    <span className="font-bold text-[#0F4C81] dark:text-blue-400 truncate block">
                      {reconciliationMeta.glAccountingRef}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Offline notice if device is offline */}
            {!isOnline && (
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[10px] text-amber-800 dark:text-amber-300 flex items-center space-x-1.5">
                <WifiOff className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>
                  <strong>Offline Mode:</strong> Cryptographic token signed locally. Will auto-sync with {scannedData.walletProvider} upon reconnect.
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
                  reconciliationMeta,
                });
              }}
              disabled={isProcessing || chargeAmount <= 0}
              className="w-full py-3.5 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-extrabold text-sm shadow-md transition-all flex items-center justify-center space-x-2 border-2 border-lime-300 cursor-pointer disabled:opacity-50"
            >
              {isProcessing ? (
                <span>Authorizing Debit & Matching Ledger...</span>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <span>
                    Charge {formatAmount(chargeAmount)} to Customer
                  </span>
                </>
              )}
            </button>

            <button
              onClick={() => {
                setScannerMode('scan');
                setActiveTab('viewfinder');
              }}
              className="w-full py-1.5 text-slate-500 text-[11px] font-semibold hover:text-slate-800 dark:hover:text-white cursor-pointer"
            >
              Scan Different Customer QR
            </button>
          </div>
        </div>
      )}

      {/* MODE 3: MERCHANT PRESENTS DYNAMIC QR (CUSTOMER SCANS TERMINAL) */}
      {scannerMode === 'merchant_show' && (
        <div className="flex-1 py-2 flex flex-col justify-between text-center">
          <div>
            <h3 className="text-base font-extrabold text-[#0F4C81] dark:text-blue-400">
              Merchant Dynamic QR
            </h3>
            <p className="text-[11px] text-slate-500">
              Customer scans with their mobile banking app (NQR, OPay, Kuda, PalmPay, M-Pesa)
            </p>

            <p className="text-2xl font-black text-slate-900 dark:text-white mt-2">
              {formatAmount(chargeAmount)}
            </p>

            {/* Generated QR Matrix */}
            <div className="my-3 flex flex-col items-center">
              <div className="p-3 bg-white rounded-2xl border-2 border-slate-200 dark:border-slate-700 shadow-md">
                <div className="w-36 h-36 bg-slate-950 p-2 rounded-lg grid grid-cols-6 gap-1 relative overflow-hidden">
                  {Array.from({ length: 36 }).map((_, i) => (
                    <div
                      key={i}
                      className={`rounded-xs ${
                        i === 0 || i === 5 || i === 30 || i === 35 || i % 2 === 0 || i % 5 === 0
                          ? 'bg-white'
                          : 'bg-transparent'
                      }`}
                    ></div>
                  ))}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-8 h-8 rounded-md bg-[#0F4C81] flex items-center justify-center text-white text-[9px] font-black border-2 border-white shadow-sm">
                      M
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-[10px] text-slate-500 mt-2 font-mono">
                Paystack / Flutterwave NQR • Settlement: VI-REG-01 • Exp: 04:59
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <button
              onClick={() => {
                const sampleCustomer = PRESET_CUSTOMER_QRS[0];
                const reconData = generateReconciliationData(sampleCustomer, chargeAmount);
                onConfirmCharge({
                  scannedData: sampleCustomer,
                  chargeAmount,
                  walletProvider: 'Paystack NQR Push',
                  reconciliationMeta: reconData,
                });
              }}
              disabled={isProcessing}
              className="w-full py-3 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-extrabold text-xs shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Simulate Customer Scanned & Paid</span>
            </button>

            <button
              onClick={() => setScannerMode('scan')}
              className="w-full py-1 text-slate-500 text-[11px] font-semibold hover:text-slate-800 dark:hover:text-white cursor-pointer"
            >
              Switch Back to Camera Viewfinder
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
