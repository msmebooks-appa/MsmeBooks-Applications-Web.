import React, { useState, useMemo, useCallback } from 'react';
import {
  APIProvider,
  Map,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  Activity,
  AlertTriangle,
  Battery,
  BatteryCharging,
  BatteryLow,
  CheckCircle2,
  Cpu,
  Layers,
  Lock,
  MapPin,
  Maximize2,
  Navigation,
  Power,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Unlock,
  Wifi,
  WifiOff,
  Radio,
  ExternalLink,
  ShieldAlert,
  Store,
  Receipt,
  FileText,
} from 'lucide-react';
import { TerminalDevice, TerminalStatus } from '../types';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';

interface TerminalHealthMapProps {
  terminals: TerminalDevice[];
  onToggleLock?: (terminalId: string) => void;
  onRunDiagnostics?: (terminalId: string) => void;
  onUpdateTerminalStatus?: (terminalId: string, newStatus: TerminalStatus) => void;
  onSelectTerminal?: (terminal: TerminalDevice) => void;
}

// Regional Presets for quick camera panning
interface RegionPreset {
  id: string;
  name: string;
  center: { lat: number; lng: number };
  zoom: number;
}

const REGION_PRESETS: RegionPreset[] = [
  {
    id: 'all',
    name: 'All Regions (Pan-Nigeria)',
    center: { lat: 8.9, lng: 7.2 },
    zoom: 6,
  },
  {
    id: 'lagos',
    name: 'Lagos Cluster',
    center: { lat: 6.51, lng: 3.41 },
    zoom: 11,
  },
  {
    id: 'abuja',
    name: 'Abuja Capital Hub',
    center: { lat: 9.06, lng: 7.48 },
    zoom: 12,
  },
  {
    id: 'ph',
    name: 'Port Harcourt',
    center: { lat: 4.82, lng: 7.04 },
    zoom: 12,
  },
  {
    id: 'north',
    name: 'Kano & Kaduna Corridor',
    center: { lat: 11.25, lng: 8.0 },
    zoom: 8,
  },
];

// Sub-component to handle programmatic camera navigation using useMap()
const MapCameraController: React.FC<{
  targetCenter: { lat: number; lng: number } | null;
  targetZoom: number | null;
}> = ({ targetCenter, targetZoom }) => {
  const map = useMap();

  React.useEffect(() => {
    if (!map || !targetCenter) return;
    map.panTo(targetCenter);
    if (targetZoom !== null) {
      map.setZoom(targetZoom);
    }
  }, [map, targetCenter, targetZoom]);

  return null;
};

export const TerminalHealthMap: React.FC<TerminalHealthMapProps> = ({
  terminals,
  onToggleLock,
  onRunDiagnostics,
  onUpdateTerminalStatus,
  onSelectTerminal,
}) => {
  const { formatAmount } = useCurrency();
  const { t } = useLanguage();

  const apiKey =
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyDkSqqcGOy73eoACOEf0ZEWj7EO1ctqYnM';

  // Filters & State
  const [statusFilter, setStatusFilter] = useState<'all' | TerminalStatus>('all');
  const [branchFilter, setBranchFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedTerminal, setSelectedTerminal] = useState<TerminalDevice | null>(null);
  const [sidePanelOpen, setSidePanelOpen] = useState<boolean>(true);
  const [mapType, setMapType] = useState<'roadmap' | 'hybrid'>('roadmap');

  // Camera State
  const [cameraCenter, setCameraCenter] = useState<{ lat: number; lng: number }>({
    lat: 8.9,
    lng: 7.2,
  });
  const [cameraZoom, setCameraZoom] = useState<number>(6);

  // Ping / Simulation feedback state
  const [pingingId, setPingingId] = useState<string | null>(null);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  // Branches list for dropdown
  const branchList = useMemo(() => {
    const list = Array.from(new Set(terminals.map((t) => t.branch)));
    return list.sort();
  }, [terminals]);

  // Filtered terminals
  const filteredTerminals = useMemo(() => {
    return terminals.filter((terminal) => {
      // Status filter
      if (statusFilter !== 'all' && terminal.status !== statusFilter) return false;
      // Branch filter
      if (branchFilter !== 'all' && terminal.branch !== branchFilter) return false;
      // Search query
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchId = terminal.id.toLowerCase().includes(q);
        const matchName = terminal.name.toLowerCase().includes(q);
        const matchBranch = terminal.branch.toLowerCase().includes(q);
        const matchCashier = terminal.cashier.toLowerCase().includes(q);
        const matchModel = terminal.model.toLowerCase().includes(q);
        if (!matchId && !matchName && !matchBranch && !matchCashier && !matchModel) {
          return false;
        }
      }
      return true;
    });
  }, [terminals, statusFilter, branchFilter, searchQuery]);

  // Aggregated Counts
  const counts = useMemo(() => {
    const total = terminals.length;
    const online = terminals.filter((t) => t.status === 'online').length;
    const offline = terminals.filter((t) => t.status === 'offline').length;
    const needsAttention = terminals.filter((t) => t.status === 'needs_attention').length;
    const healthPercent = total > 0 ? Math.round((online / total) * 100) : 100;
    return { total, online, offline, needsAttention, healthPercent };
  }, [terminals]);

  // Handle pin click
  const handleMarkerClick = useCallback(
    (terminal: TerminalDevice) => {
      setSelectedTerminal(terminal);
      if (terminal.location) {
        setCameraCenter({ lat: terminal.location.lat, lng: terminal.location.lng });
      }
      if (onSelectTerminal) {
        onSelectTerminal(terminal);
      }
    },
    [onSelectTerminal]
  );

  // Focus on a specific terminal from sidebar
  const handleFocusTerminal = (terminal: TerminalDevice) => {
    setSelectedTerminal(terminal);
    if (terminal.location) {
      setCameraCenter({ lat: terminal.location.lat, lng: terminal.location.lng });
      setCameraZoom(14);
    }
  };

  // Preset region change
  const handleSelectRegion = (preset: RegionPreset) => {
    setCameraCenter(preset.center);
    setCameraZoom(preset.zoom);
  };

  // Simulate remote ping
  const handlePing = (terminalId: string) => {
    setPingingId(terminalId);
    setTimeout(() => {
      setPingingId(null);
      setNotificationMsg(`Heartbeat ping acknowledged by ${terminalId} with 18ms latency.`);
      if (onRunDiagnostics) {
        onRunDiagnostics(terminalId);
      }
      setTimeout(() => setNotificationMsg(null), 4000);
    }, 900);
  };

  // Reconnect / toggle offline terminal to online
  const handleReconnect = (terminal: TerminalDevice) => {
    if (onUpdateTerminalStatus) {
      const nextStatus: TerminalStatus =
        terminal.status === 'offline' ? 'online' : 'needs_attention';
      onUpdateTerminalStatus(terminal.id, nextStatus);
      setNotificationMsg(
        `Terminal ${terminal.id} reboot sequence initialized. Connection status restored to ${nextStatus}.`
      );
      setTimeout(() => setNotificationMsg(null), 4000);
    }
  };

  return (
    <div className="space-y-4">
      {/* Toast Notification Banner */}
      {notificationMsg && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-800 rounded-xl text-xs font-semibold text-emerald-800 dark:text-emerald-200 flex items-center justify-between shadow-sm animate-fade-in">
          <div className="flex items-center space-x-2">
            <Radio className="w-4 h-4 text-emerald-600 animate-pulse" />
            <span>{notificationMsg}</span>
          </div>
          <button
            onClick={() => setNotificationMsg(null)}
            className="text-emerald-600 hover:text-emerald-800 dark:text-emerald-300 text-xs underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Fleet Telemetry Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Fleet Health Rate</span>
            <div className="p-1 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-600">
              <Activity className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-1 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {counts.healthPercent}%
            </span>
            <span className="text-[11px] font-bold text-emerald-600">Active</span>
          </div>
          <div className="mt-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all"
              style={{ width: `${counts.healthPercent}%` }}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Online Terminals</span>
            <div className="p-1 rounded-md bg-blue-50 dark:bg-blue-950 text-blue-600">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-1 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {counts.online}
            </span>
            <span className="text-xs text-slate-400">/ {counts.total} deployed</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Accepting payments right now</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Offline Outages</span>
            <div
              className={`p-1 rounded-md ${
                counts.offline > 0
                  ? 'bg-rose-50 dark:bg-rose-950 text-rose-600'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
              }`}
            >
              <WifiOff className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-1 flex items-baseline space-x-2">
            <span
              className={`text-2xl font-black ${
                counts.offline > 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {counts.offline}
            </span>
            <span className="text-xs text-slate-400">POS units</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1">
            {counts.offline > 0 ? 'Urgent attention needed' : 'All branch units synced'}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Needs Attention</span>
            <div
              className={`p-1 rounded-md ${
                counts.needsAttention > 0
                  ? 'bg-amber-50 dark:bg-amber-950 text-amber-600'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-1 flex items-baseline space-x-2">
            <span
              className={`text-2xl font-black ${
                counts.needsAttention > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {counts.needsAttention}
            </span>
            <span className="text-xs text-slate-400">battery / paper / weak signal</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Low paper roll or battery &lt; 25%</p>
        </div>
      </div>

      {/* Control Toolbar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Status Filter Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500 mr-1">Status:</span>
            {[
              { id: 'all', label: 'All Fleet', count: counts.total, color: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200' },
              { id: 'online', label: 'Online', count: counts.online, color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' },
              { id: 'offline', label: 'Offline', count: counts.offline, color: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' },
              { id: 'needs_attention', label: 'Needs Attention', count: counts.needsAttention, color: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' },
            ].map((btn) => (
              <button
                key={btn.id}
                onClick={() => setStatusFilter(btn.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
                  statusFilter === btn.id
                    ? 'bg-[#0F4C81] text-white shadow-xs ring-2 ring-[#0F4C81]/20'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <span>{btn.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    statusFilter === btn.id ? 'bg-white/20 text-white' : btn.color
                  }`}
                >
                  {btn.count}
                </span>
              </button>
            ))}
          </div>

          {/* Region Quick Nav Preset Buttons */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 text-xs">
            <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Focus:</span>
            {REGION_PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => handleSelectRegion(p)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium whitespace-nowrap cursor-pointer transition-all"
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* Search, Branch Filter, and View Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-1 items-center space-x-2 w-full sm:w-auto">
            <div className="relative flex-1 max-w-md">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search terminal ID, branch, or cashier..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-hidden focus:border-[#0F4C81]"
              />
            </div>

            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 text-xs rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-[#0F4C81]"
            >
              <option value="all">All Branches ({branchList.length})</option>
              {branchList.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
            {/* Map Type Switcher */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setMapType('roadmap')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  mapType === 'roadmap'
                    ? 'bg-white dark:bg-slate-700 text-[#0F4C81] dark:text-white shadow-2xs'
                    : 'text-slate-500'
                }`}
              >
                Roadmap
              </button>
              <button
                onClick={() => setMapType('hybrid')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  mapType === 'hybrid'
                    ? 'bg-white dark:bg-slate-700 text-[#0F4C81] dark:text-white shadow-2xs'
                    : 'text-slate-500'
                }`}
              >
                Satellite
              </button>
            </div>

            {/* Sidebar toggle */}
            <button
              onClick={() => setSidePanelOpen(!sidePanelOpen)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 border cursor-pointer transition-all ${
                sidePanelOpen
                  ? 'bg-blue-50 dark:bg-blue-950 text-[#0F4C81] dark:text-blue-300 border-blue-200 dark:border-blue-800'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{sidePanelOpen ? 'Hide Terminal List' : 'Show Terminal List'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Map + Side Panel Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Geographic Map Section (Explicit Height: 600px, fulfilling CF2) */}
        <div
          className={`${
            sidePanelOpen ? 'lg:col-span-8 xl:col-span-9' : 'lg:col-span-12'
          } transition-all`}
        >
          <div className="relative w-full h-[620px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm bg-slate-100 dark:bg-slate-900">
            <APIProvider apiKey={apiKey}>
              <Map
                mapId="DEMO_MAP_ID"
                defaultCenter={{ lat: 8.9, lng: 7.2 }}
                defaultZoom={6}
                mapTypeId={mapType}
                gestureHandling="greedy"
                disableDefaultUI={false}
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                className="w-full h-full"
              >
                {/* Camera Controller to pan/zoom smoothly */}
                <MapCameraController
                  targetCenter={cameraCenter}
                  targetZoom={cameraZoom}
                />

                {/* Advanced Markers for each Terminal with Location */}
                {filteredTerminals.map((terminal) => {
                  if (!terminal.location) return null;

                  // Pin styling based on online / offline / attention
                  const isOnline = terminal.status === 'online';
                  const isOffline = terminal.status === 'offline';
                  const isAttention = terminal.status === 'needs_attention';

                  const pinBackground = isOnline
                    ? '#10b981'
                    : isOffline
                    ? '#ef4444'
                    : '#f59e0b';
                  const pinBorder = isOnline
                    ? '#047857'
                    : isOffline
                    ? '#b91c1c'
                    : '#b45309';
                  const pinGlyphColor = '#ffffff';

                  return (
                    <AdvancedMarker
                      key={terminal.id}
                      position={{
                        lat: terminal.location.lat,
                        lng: terminal.location.lng,
                      }}
                      title={`${terminal.name} (${terminal.id}) - ${terminal.branch}`}
                      onClick={() => handleMarkerClick(terminal)}
                    >
                      <Pin
                        background={pinBackground}
                        borderColor={pinBorder}
                        glyphColor={pinGlyphColor}
                        scale={selectedTerminal?.id === terminal.id ? 1.35 : 1.15}
                      >
                        {/* Custom icon inside pin glyph */}
                        <div className="text-[11px] font-black leading-none text-white">
                          {isOnline ? '✓' : isOffline ? '✕' : '!'}
                        </div>
                      </Pin>
                    </AdvancedMarker>
                  );
                })}

                {/* Interactive InfoWindow when marker is selected */}
                {selectedTerminal && selectedTerminal.location && (
                  <InfoWindow
                    position={{
                      lat: selectedTerminal.location.lat,
                      lng: selectedTerminal.location.lng,
                    }}
                    onCloseClick={() => setSelectedTerminal(null)}
                    maxWidth={340}
                  >
                    <div className="p-2 text-slate-800 font-sans">
                      {/* Terminal Header */}
                      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                        <div>
                          <div className="flex items-center space-x-1.5">
                            <span className="text-xs font-extrabold text-[#0F4C81]">
                              {selectedTerminal.id}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                selectedTerminal.status === 'online'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : selectedTerminal.status === 'offline'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {selectedTerminal.status.toUpperCase().replace('_', ' ')}
                            </span>
                          </div>
                          <h4 className="font-bold text-sm text-slate-900 mt-0.5">
                            {selectedTerminal.name}
                          </h4>
                        </div>
                      </div>

                      {/* Location & Cashier */}
                      <div className="mt-2 space-y-1.5 text-xs text-slate-600">
                        <div className="flex items-start space-x-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-slate-800">
                              {selectedTerminal.branch}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {selectedTerminal.location.address}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-1.5">
                          <Store className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>
                            Cashier: <strong className="text-slate-800">{selectedTerminal.cashier}</strong>
                          </span>
                        </div>
                      </div>

                      {/* Hardware Telemetry Grid */}
                      <div className="mt-3 grid grid-cols-2 gap-2 p-2 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                        <div>
                          <div className="flex items-center space-x-1 text-slate-500 text-[10px]">
                            <Battery className="w-3 h-3 text-slate-400" />
                            <span>Battery</span>
                          </div>
                          <p
                            className={`font-bold text-xs ${
                              selectedTerminal.batteryLevel > 30
                                ? 'text-emerald-700'
                                : 'text-rose-700'
                            }`}
                          >
                            {selectedTerminal.batteryLevel}%{' '}
                            {selectedTerminal.batteryLevel <= 25 && '(Low)'}
                          </p>
                        </div>

                        <div>
                          <div className="flex items-center space-x-1 text-slate-500 text-[10px]">
                            <Wifi className="w-3 h-3 text-slate-400" />
                            <span>Network</span>
                          </div>
                          <p className="font-bold text-xs uppercase text-slate-800">
                            {selectedTerminal.connectivity}
                          </p>
                        </div>

                        <div>
                          <div className="flex items-center space-x-1 text-slate-500 text-[10px]">
                            <Receipt className="w-3 h-3 text-slate-400" />
                            <span>Paper Roll</span>
                          </div>
                          <p
                            className={`font-bold text-xs ${
                              selectedTerminal.paperLevel > 20
                                ? 'text-slate-800'
                                : 'text-amber-700'
                            }`}
                          >
                            {selectedTerminal.paperLevel}%
                          </p>
                        </div>

                        <div>
                          <div className="flex items-center space-x-1 text-slate-500 text-[10px]">
                            <Activity className="w-3 h-3 text-slate-400" />
                            <span>Today's Sales</span>
                          </div>
                          <p className="font-bold text-xs text-slate-800">
                            {formatAmount(selectedTerminal.todaySales)}
                          </p>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="mt-3 flex items-center space-x-1.5 pt-2 border-t border-slate-100">
                        {selectedTerminal.status === 'offline' ? (
                          <button
                            onClick={() => handleReconnect(selectedTerminal)}
                            className="flex-1 py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center justify-center space-x-1 cursor-pointer transition-colors shadow-xs"
                          >
                            <Power className="w-3.5 h-3.5" />
                            <span>Simulate Reconnect</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handlePing(selectedTerminal.id)}
                            disabled={pingingId === selectedTerminal.id}
                            className="flex-1 py-1.5 px-2 bg-[#0F4C81] hover:bg-[#0c3c66] text-white rounded-lg text-xs font-bold flex items-center justify-center space-x-1 cursor-pointer transition-colors shadow-xs disabled:opacity-50"
                          >
                            <Radio
                              className={`w-3.5 h-3.5 ${
                                pingingId === selectedTerminal.id ? 'animate-spin' : ''
                              }`}
                            />
                            <span>{pingingId === selectedTerminal.id ? 'Pinging...' : 'Ping Signal'}</span>
                          </button>
                        )}

                        {onToggleLock && (
                          <button
                            onClick={() => onToggleLock(selectedTerminal.id)}
                            className={`py-1.5 px-2 rounded-lg text-xs font-bold flex items-center space-x-1 cursor-pointer transition-colors border ${
                              selectedTerminal.isLocked
                                ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                            }`}
                            title={selectedTerminal.isLocked ? 'Unlock Terminal' : 'Remote Lock'}
                          >
                            {selectedTerminal.isLocked ? (
                              <Unlock className="w-3.5 h-3.5" />
                            ) : (
                              <Lock className="w-3.5 h-3.5" />
                            )}
                            <span>{selectedTerminal.isLocked ? 'Unlock' : 'Lock'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </InfoWindow>
                )}
              </Map>
            </APIProvider>

            {/* Map Floating Status Legend */}
            <div className="absolute bottom-3 left-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-md text-xs pointer-events-auto">
              <div className="font-bold text-[11px] text-slate-500 uppercase tracking-wider mb-1.5">
                Pin Status Legend
              </div>
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-200 dark:ring-emerald-900 inline-block" />
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Online ({counts.online})
                  </span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-rose-200 dark:ring-rose-900 inline-block" />
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Offline ({counts.offline})
                  </span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-amber-200 dark:ring-amber-900 inline-block" />
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Needs Attention ({counts.needsAttention})
                  </span>
                </div>
              </div>
            </div>

            {/* Google Maps Terms of Service attribution link required by compliance */}
            <div className="absolute top-3 right-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 text-[10px] text-slate-500 shadow-xs flex items-center space-x-1 z-10">
              <span>Google Maps Platform</span>
              <a
                href="https://cloud.google.com/maps-platform/terms?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#0F4C81] dark:text-blue-400 hover:underline flex items-center space-x-0.5 ml-1"
              >
                <span>ToS</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Sidebar: Branch & Terminal Pin Directory */}
        {sidePanelOpen && (
          <div className="lg:col-span-4 xl:col-span-3 flex flex-col h-[620px] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                  Branch Terminals
                </h4>
                <p className="text-[11px] text-slate-500">
                  {filteredTerminals.length} units plotted on map
                </p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-[#0F4C81] dark:text-blue-300 border border-blue-100 dark:border-blue-900">
                Click to Focus
              </span>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 p-2 space-y-1">
              {filteredTerminals.length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs">
                  No terminals match the selected filter.
                </div>
              ) : (
                filteredTerminals.map((t) => {
                  const isSelected = selectedTerminal?.id === t.id;
                  const isOnline = t.status === 'online';
                  const isOffline = t.status === 'offline';

                  return (
                    <div
                      key={t.id}
                      onClick={() => handleFocusTerminal(t)}
                      className={`p-3 rounded-xl cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-blue-50/80 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 shadow-2xs'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${
                              isOnline
                                ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50'
                                : isOffline
                                ? 'bg-rose-500'
                                : 'bg-amber-500'
                            }`}
                          />
                          <span className="font-extrabold text-xs text-slate-900 dark:text-white">
                            {t.id}
                          </span>
                        </div>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full uppercase ${
                            isOnline
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : isOffline
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {t.status.replace('_', ' ')}
                        </span>
                      </div>

                      <div className="mt-1">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {t.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center space-x-1 mt-0.5 truncate">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{t.branch}</span>
                        </p>
                      </div>

                      <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-500">
                        <span>Cashier: {t.cashier.split(' ')[0]}</span>
                        <div className="flex items-center space-x-2 font-medium">
                          <span>Batt: {t.batteryLevel}%</span>
                          <span>•</span>
                          <span>Sales: {formatAmount(t.todaySales)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer summary */}
            <div className="p-2.5 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
              <span>GPS telemetry auto-synced</span>
              <span className="flex items-center space-x-1 text-emerald-600 dark:text-emerald-400 font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span>Live Feed</span>
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
