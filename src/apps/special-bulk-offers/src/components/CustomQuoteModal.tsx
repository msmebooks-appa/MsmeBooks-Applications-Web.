import React, { useState, useEffect, useRef } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import {
  X, Check, Building, Phone, Mail, User,
  Globe, MessageSquare, ArrowRight, ShieldCheck,
  Send, Sparkles, Mic, MicOff, Loader2, RotateCcw,
  Volume2, CheckCircle2, AlertCircle, Wand2
} from 'lucide-react';

interface ExtractedQuoteData {
  businessName?: string;
  name?: string;
  email?: string;
  phone?: string;
  country?: string;
  branches?: string;
  users?: string;
  warehouses?: string;
  notes?: string;
  detectedModules?: string[];
}

export const CustomQuoteModal: React.FC = () => {
  const {
    isQuoteModalOpen,
    setIsQuoteModalOpen,
    selectedCurrency,
    addCustomQuote
  } = useMsmeBooks();

  const [submitted, setSubmitted] = useState(false);
  const [quoteRef, setQuoteRef] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    businessName: '',
    email: '',
    phone: '',
    country: selectedCurrency.country,
    branches: '2-5 Branches',
    users: '6-20 Users',
    warehouses: '1-2 Warehouses',
    notes: ''
  });

  // Voice Recognition & AI Extraction State
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessingAI, setIsProcessingAI] = useState(false);
  const [aiSuccessMessage, setAiSuccessMessage] = useState<string | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [highlightedFields, setHighlightedFields] = useState<string[]>([]);
  const [isSpeechSupported, setIsSpeechSupported] = useState(true);
  const [showVoiceAssist, setShowVoiceAssist] = useState(true);

  const recognitionRef = useRef<any>(null);

  // Check speech recognition support
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setIsSpeechSupported(false);
      }
    }
  }, []);

  // Clean up speech recognition on close or unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore cleanup errors
        }
      }
    };
  }, []);

  // When currency changes, sync country default if field hasn't been modified
  useEffect(() => {
    if (!formData.country || formData.country === 'Nigeria') {
      setFormData(prev => ({ ...prev, country: selectedCurrency.country }));
    }
  }, [selectedCurrency]);

  if (!isQuoteModalOpen) return null;

  const startListening = () => {
    setSpeechError(null);
    setAiSuccessMessage(null);

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechError('SpeechRecognition is not supported in this browser. You can type spoken text below or fill the form manually.');
      setIsSpeechSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript + ' ';
        }
        setTranscript(currentTranscript.trim());
      };

      recognition.onerror = (event: any) => {
        console.warn('SpeechRecognition error:', event.error);
        if (event.error === 'not-allowed') {
          setSpeechError('Microphone permission was denied. Please allow microphone access in your browser or type your description.');
        } else if (event.error !== 'no-speech') {
          setSpeechError(`Speech recognition notice: ${event.error}. You can still proceed or edit the text.`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.error('Failed to start SpeechRecognition:', err);
      setSpeechError('Unable to access microphone. You can type requirements or try again.');
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
  };

  const applyExtractedDataToForm = (data: ExtractedQuoteData) => {
    const newlyHighlighted: string[] = [];

    setFormData(prev => {
      const updated = { ...prev };

      if (data.businessName && data.businessName.trim()) {
        updated.businessName = data.businessName.trim();
        newlyHighlighted.push('businessName');
      }

      if (data.name && data.name.trim()) {
        updated.name = data.name.trim();
        newlyHighlighted.push('name');
      }

      if (data.email && data.email.trim()) {
        updated.email = data.email.trim();
        newlyHighlighted.push('email');
      }

      if (data.phone && data.phone.trim()) {
        updated.phone = data.phone.trim();
        newlyHighlighted.push('phone');
      }

      if (data.country && data.country.trim()) {
        updated.country = data.country.trim();
        newlyHighlighted.push('country');
      }

      if (data.branches && data.branches.trim()) {
        updated.branches = data.branches.trim();
        newlyHighlighted.push('branches');
      }

      if (data.users && data.users.trim()) {
        updated.users = data.users.trim();
        newlyHighlighted.push('users');
      }

      if (data.warehouses && data.warehouses.trim()) {
        updated.warehouses = data.warehouses.trim();
        newlyHighlighted.push('warehouses');
      }

      if (data.notes && data.notes.trim()) {
        updated.notes = data.notes.trim();
        newlyHighlighted.push('notes');
      }

      return updated;
    });

    setHighlightedFields(newlyHighlighted);
    setAiSuccessMessage(
      `✨ AI successfully extracted ${newlyHighlighted.length} fields from your voice requirements!`
    );

    // Fade highlight after 4 seconds
    setTimeout(() => {
      setHighlightedFields([]);
    }, 4000);
  };

  // Client-side NLP heuristic fallback in case backend is offline or no API key
  const parseClientHeuristic = (textToParse: string): ExtractedQuoteData => {
    const text = textToParse.toLowerCase();

    // Email
    const emailMatch = textToParse.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const email = emailMatch ? emailMatch[0] : '';

    // Phone
    const phoneMatch = textToParse.match(/(?:\+?\d{1,4}[-.\s]?)?\(?\d{3,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/);
    const phone = phoneMatch && phoneMatch[0].length >= 8 ? phoneMatch[0].trim() : '';

    // Branches
    let branches = '2-5 Branches';
    if (text.includes('1 branch') || text.includes('single branch') || text.includes('one branch') || text.includes('one store') || text.includes('1 store')) {
      branches = '1 Branch';
    } else if (text.includes('16') || text.includes('20 branch') || text.includes('many branches') || text.includes('nationwide') || text.includes('25 branch')) {
      branches = '16+ Branches';
    } else if (text.includes('6') || text.includes('7') || text.includes('8') || text.includes('10') || text.includes('12') || text.includes('15 branch')) {
      branches = '6-15 Branches';
    } else if (text.includes('2 branch') || text.includes('3 branch') || text.includes('4 branch') || text.includes('5 branch')) {
      branches = '2-5 Branches';
    }

    // Users
    let users = '6-20 Users';
    if (text.includes('1 user') || text.includes('2 user') || text.includes('3 user') || text.includes('solo') || text.includes('small team') || text.includes('5 user')) {
      users = '1-5 Users';
    } else if (text.includes('50+') || text.includes('100') || text.includes('hundred') || text.includes('enterprise users') || text.includes('large staff')) {
      users = '50+ Users';
    } else if (text.includes('25') || text.includes('30') || text.includes('40') || text.includes('50 user')) {
      users = '21-50 Users';
    } else if (text.includes('6') || text.includes('10') || text.includes('15') || text.includes('20 user') || text.includes('cashiers')) {
      users = '6-20 Users';
    }

    // Warehouses
    let warehouses = '1-2 Warehouses';
    if (text.includes('no warehouse') || text.includes('1 warehouse') || text.includes('single warehouse') || text.includes('one warehouse')) {
      warehouses = '1 Warehouse';
    } else if (text.includes('6 warehouse') || text.includes('10 warehouse') || text.includes('many warehouse')) {
      warehouses = '6+ Warehouses';
    } else if (text.includes('warehouse') || text.includes('storage') || text.includes('depot')) {
      warehouses = '2-5 Warehouses';
    }

    // Modules
    const detected: string[] = [];
    if (text.includes('pos') || text.includes('cashier') || text.includes('checkout') || text.includes('receipt')) detected.push('POS & Retail');
    if (text.includes('inventor') || text.includes('stock') || text.includes('barcode')) detected.push('Inventory & Warehousing');
    if (text.includes('account') || text.includes('bookkeep') || text.includes('ledger') || text.includes('tax') || text.includes('vat')) detected.push('Accounting & Tax');
    if (text.includes('payroll') || text.includes('hr') || text.includes('salary') || text.includes('employee')) detected.push('HR & Payroll');
    if (text.includes('multi branch') || text.includes('multi-branch') || text.includes('multiple branches')) detected.push('Multi-Branch HQ Sync');

    // Business Name
    let businessName = '';
    const bizPatterns = [
      /(?:we are|company is|business name is|calling from|organization is|named)\s+([A-Za-z0-9\s&'-]+?)(?=\s+(?:with|in|having|located|and|we need|my name|email|,|\.))/i,
      /(?:at|for)\s+([A-Za-z0-9\s&'-]+?)(?=\s+(?:with|in|and|,|\.))/i
    ];
    for (const pat of bizPatterns) {
      const match = textToParse.match(pat);
      if (match && match[1] && match[1].trim().length > 2) {
        businessName = match[1].trim();
        break;
      }
    }

    // Contact person name
    let name = '';
    const nameMatch = textToParse.match(/(?:my name is|i am|this is|contact person is|director is)\s+([A-Za-z\s]+?)(?=\s+(?:from|at|my email|phone|and|,|\.))/i);
    if (nameMatch && nameMatch[1] && nameMatch[1].trim().length > 2) {
      name = nameMatch[1].trim();
    }

    // Country
    let country = selectedCurrency.country;
    if (text.includes('nigeria') || text.includes('lagos') || text.includes('abuja')) country = 'Nigeria';
    else if (text.includes('ghana') || text.includes('accra')) country = 'Ghana';
    else if (text.includes('kenya') || text.includes('nairobi')) country = 'Kenya';
    else if (text.includes('south africa') || text.includes('johannesburg')) country = 'South Africa';
    else if (text.includes('united kingdom') || text.includes('london') || text.includes('uk')) country = 'United Kingdom';
    else if (text.includes('united states') || text.includes('usa')) country = 'Global / US';

    const notes = `Voice Requirement Summary:
${detected.length > 0 ? `• Modules requested: ${detected.join(', ')}\n` : ''}• Deployment Scale: ${branches}, ${users}, ${warehouses}
• Spoken Details: "${textToParse.trim()}"`;

    return {
      businessName,
      name,
      email,
      phone,
      country,
      branches,
      users,
      warehouses,
      notes,
      detectedModules: detected
    };
  };

  const processTranscriptWithAI = async (textOverride?: string) => {
    const textToProcess = (textOverride || transcript).trim();
    if (!textToProcess) {
      setSpeechError('Please speak or enter requirements first before extracting with AI.');
      return;
    }

    stopListening();
    setIsProcessingAI(true);
    setSpeechError(null);

    try {
      // Call server-side Gemini API route
      const response = await fetch('/api/parse-quote-voice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          transcript: textToProcess,
          defaultCountry: selectedCurrency.country
        })
      });

      if (response.ok) {
        const result = await response.json();
        if (result && result.data) {
          applyExtractedDataToForm(result.data);
        } else {
          // Fallback to client-side extractor
          const fallbackData = parseClientHeuristic(textToProcess);
          applyExtractedDataToForm(fallbackData);
        }
      } else {
        // HTTP error, run client heuristic
        const fallbackData = parseClientHeuristic(textToProcess);
        applyExtractedDataToForm(fallbackData);
      }
    } catch (err) {
      console.warn('Network call to AI endpoint failed, using client extractor:', err);
      const fallbackData = parseClientHeuristic(textToProcess);
      applyExtractedDataToForm(fallbackData);
    } finally {
      setIsProcessingAI(false);
    }
  };

  const handleUseSampleVoice = () => {
    const sample = `We are Horizon Supermarkets in Lagos with 5 branches, 22 cashier users, and 2 central warehouses. We need multi-branch POS, inventory stock tracking, and payroll. My name is Chief Adeleke, contact email is adeleke@horizon.ng and phone is +234 915 848 2622.`;
    setTranscript(sample);
    processTranscriptWithAI(sample);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.businessName || !formData.email || !formData.phone) {
      alert('Please fill out all required fields.');
      return;
    }

    const refId = `Q-${Math.floor(100000 + Math.random() * 900000)}`;

    addCustomQuote({
      id: refId,
      name: formData.name || formData.businessName,
      businessName: formData.businessName,
      email: formData.email,
      phone: formData.phone,
      country: formData.country,
      branches: formData.branches,
      users: formData.users,
      warehouses: formData.warehouses,
      notes: formData.notes,
      createdAt: new Date().toISOString()
    });

    setQuoteRef(refId);
    setSubmitted(true);
  };

  const handleClose = () => {
    stopListening();
    setIsQuoteModalOpen(false);
    setSubmitted(false);
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-start justify-center pt-4 sm:pt-6 pb-8 px-4 sm:px-6 animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 relative transition-colors">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 to-slate-900 dark:from-slate-950 dark:to-blue-950 text-white p-5 sm:p-6 flex items-center justify-between border-b border-blue-800/50 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-lime-400 text-slate-950 flex items-center justify-center font-bold">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                <span>{submitted ? 'Quotation Request Received!' : 'Request Custom Enterprise Quote'}</span>
                {!submitted && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-lime-400 text-slate-950 flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5" />
                    AI Voice Ready
                  </span>
                )}
              </h3>
              <p className="text-xs text-blue-200 dark:text-slate-400">
                {submitted ? 'Our enterprise sales director will contact you promptly' : 'Multi-branch & large volume deployment pricing'}
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-6">
            <div className="w-14 h-14 rounded-full bg-lime-100 dark:bg-lime-950/60 text-lime-700 dark:text-lime-400 mx-auto flex items-center justify-center">
              <Check className="w-7 h-7 stroke-[3]" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-lime-700 dark:text-lime-300 bg-lime-50 dark:bg-lime-950/40 px-3 py-1 rounded-full border border-lime-200 dark:border-lime-700">
                Quote Reference: {quoteRef}
              </span>
              <h4 className="text-xl font-extrabold text-slate-900 dark:text-white mt-3">
                Thank You, {formData.businessName}!
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto mt-2 leading-relaxed">
                We have logged your enterprise specifications. A dedicated Account Director will prepare your custom volume discount proposal and reach you at <strong>{formData.phone}</strong> and <strong>{formData.email}</strong> within 2 business hours.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <a
                href={`https://wa.me/2349158482622?text=Hello%20MsmeBooks,%20I%20requested%20an%20enterprise%20quote%20(${quoteRef})%20for%20${encodeURIComponent(formData.businessName)}`}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-lime-400 hover:bg-lime-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Chat Instantly on WhatsApp</span>
              </a>

              <button
                onClick={handleClose}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 sm:p-8 space-y-5">
            
            {/* AI Voice Requirement Assistant Banner */}
            <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-white p-4 sm:p-5 border border-blue-800/80 dark:border-slate-800 shadow-md relative overflow-hidden">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                    isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-lime-400 text-slate-950'
                  }`}>
                    {isListening ? <Mic className="w-5 h-5" /> : <Wand2 className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-white tracking-wide uppercase">
                        AI Voice Auto-Fill
                      </h4>
                      <span className="text-[10px] bg-lime-400/20 text-lime-300 font-bold px-2 py-0.2 rounded-full border border-lime-400/30">
                        SpeechRecognition
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Speak your business requirements naturally; AI will extract and fill the form.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowVoiceAssist(!showVoiceAssist)}
                  className="text-xs text-blue-300 dark:text-lime-300 hover:text-white underline cursor-pointer"
                >
                  {showVoiceAssist ? 'Hide Voice' : 'Show Voice'}
                </button>
              </div>

              {showVoiceAssist && (
                <div className="space-y-3 pt-2 border-t border-slate-800">
                  {/* Speech Control Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    {!isListening ? (
                      <button
                        type="button"
                        onClick={startListening}
                        className="px-3.5 py-2 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer"
                      >
                        <Mic className="w-4 h-4 text-slate-950" />
                        <span>Start Speaking</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={stopListening}
                        className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer animate-pulse"
                      >
                        <MicOff className="w-4 h-4" />
                        <span>Stop Listening</span>
                      </button>
                    )}

                    {transcript && (
                      <button
                        type="button"
                        disabled={isProcessingAI}
                        onClick={() => processTranscriptWithAI()}
                        className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        {isProcessingAI ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Extracting with AI...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5 text-lime-300" />
                            <span>AI Auto-Fill Form</span>
                          </>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleUseSampleVoice}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium transition-colors cursor-pointer ml-auto flex items-center gap-1"
                    >
                      <Volume2 className="w-3 h-3 text-lime-400" />
                      <span>Try Sample Voice</span>
                    </button>
                  </div>

                  {/* Listening animation wave */}
                  {isListening && (
                    <div className="flex items-center gap-2 py-1.5 px-3 bg-red-950/40 border border-red-500/30 rounded-lg text-xs text-red-300">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                      </span>
                      <span>Listening... Speak now (e.g. company name, number of stores, staff, POS/accounting needs)</span>
                    </div>
                  )}

                  {/* Live Transcript Box */}
                  {transcript && (
                    <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800 text-xs text-slate-200">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center justify-between">
                        <span>Spoken Transcript</span>
                        <button
                          type="button"
                          onClick={() => setTranscript('')}
                          className="text-slate-500 hover:text-slate-300 flex items-center gap-0.5 cursor-pointer"
                        >
                          <RotateCcw className="w-2.5 h-2.5" />
                          <span>Clear</span>
                        </button>
                      </div>
                      <p className="italic text-slate-300 max-h-20 overflow-y-auto leading-relaxed">
                        "{transcript}"
                      </p>
                    </div>
                  )}

                  {/* Error / Warning notification */}
                  {speechError && (
                    <div className="flex items-center gap-2 p-2 bg-amber-950/40 border border-amber-500/30 rounded-lg text-xs text-amber-300">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{speechError}</span>
                    </div>
                  )}

                  {/* Success indicator */}
                  {aiSuccessMessage && (
                    <div className="flex items-center gap-2 p-2 bg-lime-950/50 border border-lime-400/40 rounded-lg text-xs text-lime-300 font-semibold animate-fade-in">
                      <CheckCircle2 className="w-4 h-4 text-lime-400 shrink-0" />
                      <span>{aiSuccessMessage}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Custom Quote Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                    <span>Business / Organization Name *</span>
                    {highlightedFields.includes('businessName') && (
                      <span className="text-[10px] text-lime-700 dark:text-lime-400 font-bold flex items-center gap-0.5">
                        <Sparkles className="w-2.5 h-2.5" /> AI Filled
                      </span>
                    )}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. West African Mills Ltd"
                    value={formData.businessName}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border text-xs dark:bg-slate-800 dark:text-white transition-all ${
                      highlightedFields.includes('businessName')
                        ? 'border-lime-500 ring-2 ring-lime-400/30 bg-lime-50/30 dark:bg-lime-950/20'
                        : 'border-slate-300 dark:border-slate-700 focus:ring-1 focus:ring-blue-600'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                    <span>Contact Person Name *</span>
                    {highlightedFields.includes('name') && (
                      <span className="text-[10px] text-lime-700 dark:text-lime-400 font-bold flex items-center gap-0.5">
                        <Sparkles className="w-2.5 h-2.5" /> AI Filled
                      </span>
                    )}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Chief Executive / Director"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border text-xs dark:bg-slate-800 dark:text-white transition-all ${
                      highlightedFields.includes('name')
                        ? 'border-lime-500 ring-2 ring-lime-400/30 bg-lime-50/30 dark:bg-lime-950/20'
                        : 'border-slate-300 dark:border-slate-700 focus:ring-1 focus:ring-blue-600'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                    <span>Corporate Email *</span>
                    {highlightedFields.includes('email') && (
                      <span className="text-[10px] text-lime-700 dark:text-lime-400 font-bold flex items-center gap-0.5">
                        <Sparkles className="w-2.5 h-2.5" /> AI Filled
                      </span>
                    )}
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="director@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border text-xs dark:bg-slate-800 dark:text-white transition-all ${
                      highlightedFields.includes('email')
                        ? 'border-lime-500 ring-2 ring-lime-400/30 bg-lime-50/30 dark:bg-lime-950/20'
                        : 'border-slate-300 dark:border-slate-700 focus:ring-1 focus:ring-blue-600'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                    <span>Phone / WhatsApp *</span>
                    {highlightedFields.includes('phone') && (
                      <span className="text-[10px] text-lime-700 dark:text-lime-400 font-bold flex items-center gap-0.5">
                        <Sparkles className="w-2.5 h-2.5" /> AI Filled
                      </span>
                    )}
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+234 915 848 2622"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border text-xs dark:bg-slate-800 dark:text-white transition-all ${
                      highlightedFields.includes('phone')
                        ? 'border-lime-500 ring-2 ring-lime-400/30 bg-lime-50/30 dark:bg-lime-950/20'
                        : 'border-slate-300 dark:border-slate-700 focus:ring-1 focus:ring-blue-600'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                    <span>Branches</span>
                    {highlightedFields.includes('branches') && (
                      <span className="text-[10px] text-lime-700 dark:text-lime-400 font-bold">AI</span>
                    )}
                  </label>
                  <select
                    value={formData.branches}
                    onChange={(e) => setFormData({ ...formData, branches: e.target.value })}
                    className={`w-full px-2.5 py-2 rounded-xl border text-xs bg-white dark:bg-slate-800 dark:text-white transition-all ${
                      highlightedFields.includes('branches')
                        ? 'border-lime-500 ring-2 ring-lime-400/30 bg-lime-50/20 dark:bg-lime-950/20'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    <option>1 Branch</option>
                    <option>2-5 Branches</option>
                    <option>6-15 Branches</option>
                    <option>16+ Branches</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                    <span>Users</span>
                    {highlightedFields.includes('users') && (
                      <span className="text-[10px] text-lime-700 dark:text-lime-400 font-bold">AI</span>
                    )}
                  </label>
                  <select
                    value={formData.users}
                    onChange={(e) => setFormData({ ...formData, users: e.target.value })}
                    className={`w-full px-2.5 py-2 rounded-xl border text-xs bg-white dark:bg-slate-800 dark:text-white transition-all ${
                      highlightedFields.includes('users')
                        ? 'border-lime-500 ring-2 ring-lime-400/30 bg-lime-50/20 dark:bg-lime-950/20'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    <option>1-5 Users</option>
                    <option>6-20 Users</option>
                    <option>21-50 Users</option>
                    <option>50+ Users</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                    <span>Warehouses</span>
                    {highlightedFields.includes('warehouses') && (
                      <span className="text-[10px] text-lime-700 dark:text-lime-400 font-bold">AI</span>
                    )}
                  </label>
                  <select
                    value={formData.warehouses}
                    onChange={(e) => setFormData({ ...formData, warehouses: e.target.value })}
                    className={`w-full px-2.5 py-2 rounded-xl border text-xs bg-white dark:bg-slate-800 dark:text-white transition-all ${
                      highlightedFields.includes('warehouses')
                        ? 'border-lime-500 ring-2 ring-lime-400/30 bg-lime-50/20 dark:bg-lime-950/20'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    <option>1 Warehouse</option>
                    <option>2-5 Warehouses</option>
                    <option>6+ Warehouses</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                  <span>Specific Modules or Integration Requirements</span>
                  {highlightedFields.includes('notes') && (
                    <span className="text-[10px] text-lime-700 dark:text-lime-400 font-bold flex items-center gap-0.5">
                      <Sparkles className="w-2.5 h-2.5" /> AI Filled
                    </span>
                  )}
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe your current accounting/POS setup, custom requirements, or timeline..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border text-xs dark:bg-slate-800 dark:text-white transition-all ${
                    highlightedFields.includes('notes')
                      ? 'border-lime-500 ring-2 ring-lime-400/30 bg-lime-50/20 dark:bg-lime-950/20'
                      : 'border-slate-300 dark:border-slate-700 focus:ring-1 focus:ring-blue-600'
                  }`}
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Submit Enterprise Quote Request</span>
              </button>

              <div className="text-[11px] text-slate-500 dark:text-slate-400 text-center flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400" />
                <span>Zero obligation • Confidential enterprise data handling</span>
              </div>

            </form>
          </div>
        )}

      </div>
    </div>
  );
};
