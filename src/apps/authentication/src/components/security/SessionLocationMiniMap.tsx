import React, { useState } from 'react';
import {
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Globe,
  Wifi,
  AlertTriangle,
  Ban,
  CheckCircle2,
  Laptop,
  Smartphone,
  Clock,
  Crosshair,
} from 'lucide-react';
import { GeoLoginLocation } from '../../types';

interface SessionLocationMiniMapProps {
  locations: GeoLoginLocation[];
  blockedIps: string[];
  onBlockIp: (loc: GeoLoginLocation) => void;
  onTrustLocation: (loc: GeoLoginLocation) => void;
  onTerminateLinkedSession?: (sessionId: string) => void;
  activeSessionIds?: string[];
}

export const SessionLocationMiniMap: React.FC<SessionLocationMiniMapProps> = ({
  locations,
  blockedIps,
  onBlockIp,
  onTrustLocation,
  onTerminateLinkedSession,
  activeSessionIds = [],
}) => {
  // Default select suspicious location if present so users spot it immediately, otherwise first location
  const defaultSelected =
    locations.find((l) => l.status === 'suspicious') || locations[0] || null;
  const [selectedId, setSelectedId] = useState<string | null>(defaultSelected?.id || null);
  const [filterMode, setFilterMode] = useState<'all' | 'suspicious'>('all');

  const lastFiveLocations = locations.slice(0, 5);
  const visibleLocations =
    filterMode === 'suspicious'
      ? lastFiveLocations.filter((l) => l.status === 'suspicious')
      : lastFiveLocations;

  const selectedLocation =
    lastFiveLocations.find((l) => l.id === selectedId) ||
    visibleLocations[0] ||
    lastFiveLocations[0];

  const suspiciousCount = lastFiveLocations.filter(
    (l) => l.status === 'suspicious' && !blockedIps.includes(l.ipAddress)
  ).length;

  const currentLocation = lastFiveLocations.find((l) => l.status === 'current');

  return (
    <div
      id="session-location-minimap"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071626]/80 p-3 sm:p-5 space-y-3 sm:space-y-4"
    >
      {/* Mini Map Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-start sm:items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#0F4C81]/15 text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-xs sm:text-sm font-extrabold text-[#072644] dark:text-white">
                IP Geolocation Mini Map (Last 5 Logins)
              </h4>
              {suspiciousCount > 0 ? (
                <span className="px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/70 text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  <span>{suspiciousCount} Suspicious IP</span>
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-[#84CC16]/20 text-[#65A30D] dark:text-[#84CC16] border border-[#84CC16]/30 text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>All Regions Verified</span>
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              CSS coordinate marker overlay plotting your 5 most recent authentication IPs to spot anomalous geographic logins.
            </p>
          </div>
        </div>

        {/* Filter Toggle */}
        <div className="flex items-center bg-slate-200/80 dark:bg-slate-800/90 p-0.5 rounded-lg text-[11px] font-bold self-start sm:self-center shrink-0">
          <button
            type="button"
            id="btn-map-filter-all"
            onClick={() => setFilterMode('all')}
            className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
              filterMode === 'all'
                ? 'bg-white dark:bg-[#0B1E33] text-[#072644] dark:text-white shadow-2xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
            }`}
          >
            All 5 IPs
          </button>
          <button
            type="button"
            id="btn-map-filter-suspicious"
            onClick={() => {
              setFilterMode('suspicious');
              const firstSuspicious = lastFiveLocations.find((l) => l.status === 'suspicious');
              if (firstSuspicious) setSelectedId(firstSuspicious.id);
            }}
            className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer ${
              filterMode === 'suspicious'
                ? 'bg-rose-600 text-white shadow-2xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-rose-600'
            }`}
          >
            <ShieldAlert className="w-3 h-3" />
            <span>Suspicious ({lastFiveLocations.filter((l) => l.status === 'suspicious').length})</span>
          </button>
        </div>
      </div>

      {/* Main Grid: CSS Mini Map + Last 5 IP Location Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-stretch">
        {/* Left: CSS Map Canvas with Marker Overlay */}
        <div className="lg:col-span-7 flex flex-col gap-2 sm:gap-2.5">
          <div
            id="geo-minimap-canvas"
            className="relative w-full h-[205px] sm:h-[280px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700/80 bg-gradient-to-br from-[#EAF2F9] via-[#DCE9F5] to-[#CFE1F1] dark:from-[#06182B] dark:via-[#082038] dark:to-[#04111F] shadow-inner select-none"
            role="region"
            aria-label="Interactive IP login location mini map"
          >
            {/* Subtle CSS Latitude / Longitude Radar Grid */}
            <div
              className="absolute inset-0 pointer-events-none opacity-35 dark:opacity-25"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(15, 76, 129, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 76, 129, 0.22) 1px, transparent 1px)',
                backgroundSize: '12.5% 20%',
              }}
            />

            {/* Stylized EMEA (Europe + Africa + Middle East) Continent Silhouettes */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {/* Europe Silhouette */}
              <path
                d="M28,28 L33,21 L39,18 L43,12 L52,10 L62,12 L69,18 L66,26 L58,28 L53,31 L46,30 L40,33 L32,32 Z"
                className="fill-[#BBD3E8]/70 stroke-[#0F4C81]/25 dark:fill-[#113356]/80 dark:stroke-[#38BDF8]/25"
                strokeWidth="0.4"
              />
              {/* UK & Ireland */}
              <path
                d="M29,15 L33,13 L35,19 L31,21 Z"
                className="fill-[#BBD3E8]/70 stroke-[#0F4C81]/25 dark:fill-[#113356]/80 dark:stroke-[#38BDF8]/25"
                strokeWidth="0.4"
              />
              {/* Middle East / Arabian Peninsula */}
              <path
                d="M66,34 L77,32 L85,40 L81,51 L71,52 L65,42 Z"
                className="fill-[#BBD3E8]/60 stroke-[#0F4C81]/20 dark:fill-[#113356]/70 dark:stroke-[#38BDF8]/20"
                strokeWidth="0.4"
              />
              {/* Africa Continent Silhouette */}
              <path
                d="M27,40 L37,36 L52,36 L63,40 L69,50 L74,56 L70,68 L64,78 L58,89 L50,91 L46,80 L43,69 L36,63 L27,59 L24,50 Z"
                className="fill-[#C5DCF0]/85 stroke-[#0F4C81]/35 dark:fill-[#133A61]/90 dark:stroke-[#84CC16]/30"
                strokeWidth="0.45"
              />
              {/* Madagascar */}
              <path
                d="M73,75 L76,73 L75,83 L71,84 Z"
                className="fill-[#C5DCF0]/75 stroke-[#0F4C81]/25 dark:fill-[#133A61]/80 dark:stroke-[#84CC16]/25"
                strokeWidth="0.35"
              />

              {/* Dashed Anomaly Arc between Current Location and Suspicious Login */}
              {currentLocation &&
                visibleLocations
                  .filter((loc) => loc.status === 'suspicious')
                  .map((suspiciousLoc) => (
                    <path
                      key={`arc-${suspiciousLoc.id}`}
                      d={`M ${currentLocation.mapX} ${currentLocation.mapY} Q ${
                        (currentLocation.mapX + suspiciousLoc.mapX) / 2 - 8
                      } ${(currentLocation.mapY + suspiciousLoc.mapY) / 2} ${
                        suspiciousLoc.mapX
                      } ${suspiciousLoc.mapY}`}
                      fill="none"
                      stroke="#EF4444"
                      strokeWidth="0.55"
                      strokeDasharray="1.8 1.4"
                      opacity="0.75"
                    />
                  ))}
            </svg>

            {/* Subtle Regional Watermark Labels */}
            <span className="absolute top-[10%] left-[54%] text-[9px] font-bold uppercase tracking-widest text-[#0F4C81]/45 dark:text-slate-400/50 pointer-events-none">
              Europe
            </span>
            <span className="absolute top-[43%] left-[38%] text-[9px] font-bold uppercase tracking-widest text-[#0F4C81]/45 dark:text-slate-400/50 pointer-events-none">
              West Africa
            </span>
            <span className="absolute top-[56%] left-[63%] text-[9px] font-bold uppercase tracking-widest text-[#0F4C81]/45 dark:text-slate-400/50 pointer-events-none">
              East Africa
            </span>

            {/* Top-Left Map Telemetry Overlay Badge */}
            <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-white/85 dark:bg-[#081A2E]/90 backdrop-blur-xs border border-slate-200/80 dark:border-slate-700/80 text-[10px] font-bold text-[#072644] dark:text-slate-200 flex items-center gap-1.5 shadow-2xs pointer-events-none">
              <Crosshair className="w-3 h-3 text-[#0F4C81] dark:text-[#84CC16]" />
              <span>Geo-IP Overlay • {visibleLocations.length} / 5 Plotted</span>
            </div>

            {/* CSS-Based Marker Overlay (Last 5 Login Locations) */}
            {visibleLocations.map((loc, index) => {
              const isSelected = selectedLocation?.id === loc.id;
              const isBlocked = blockedIps.includes(loc.ipAddress);
              const isSuspicious = loc.status === 'suspicious' && !isBlocked;
              const isCurrent = loc.status === 'current';

              return (
                <button
                  key={loc.id}
                  type="button"
                  id={`map-marker-${loc.id}`}
                  onClick={() => setSelectedId(loc.id)}
                  onMouseEnter={() => setSelectedId(loc.id)}
                  aria-label={`Login location ${index + 1}: ${loc.city}, ${loc.country} (${loc.ipAddress})`}
                  style={{
                    left: `${loc.mapX}%`,
                    top: `${loc.mapY}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus:outline-none transition-transform duration-200 ${
                    isSelected ? 'z-30 scale-125' : 'z-20 hover:scale-115'
                  }`}
                >
                  {/* Animated Radar Pulse Ring for Current & Suspicious Logins */}
                  {(isCurrent || isSuspicious) && (
                    <span
                      className={`absolute -inset-2 rounded-full animate-ping opacity-60 pointer-events-none ${
                        isSuspicious ? 'bg-rose-500' : 'bg-[#84CC16]'
                      }`}
                    />
                  )}

                  {/* Selected Halo Ring */}
                  {isSelected && (
                    <span
                      className={`absolute -inset-1.5 rounded-full ring-2 pointer-events-none ${
                        isSuspicious
                          ? 'ring-rose-500/80 bg-rose-500/20'
                          : isBlocked
                          ? 'ring-slate-400 bg-slate-500/20'
                          : isCurrent
                          ? 'ring-[#84CC16] bg-[#84CC16]/20'
                          : 'ring-[#0F4C81] dark:ring-sky-400 bg-[#0F4C81]/20'
                      }`}
                    />
                  )}

                  {/* CSS Marker Pin Dot */}
                  <span
                    className={`relative flex items-center justify-center w-5 h-5 rounded-full border-2 border-white dark:border-[#071626] shadow-md text-[9px] font-black transition-colors ${
                      isBlocked
                        ? 'bg-slate-500 text-white'
                        : isSuspicious
                        ? 'bg-rose-600 text-white'
                        : isCurrent
                        ? 'bg-[#84CC16] text-[#072644]'
                        : 'bg-[#0F4C81] dark:bg-sky-500 text-white'
                    }`}
                  >
                    {isSuspicious ? '!' : index + 1}
                  </span>

                  {/* Compact City Tag on Map */}
                  <span
                    className={`absolute left-1/2 -translate-x-1/2 top-full mt-1 px-1.5 py-0.5 rounded text-[9px] font-bold whitespace-nowrap shadow-xs pointer-events-none transition-opacity ${
                      isSelected
                        ? 'opacity-100'
                        : 'opacity-80 group-hover:opacity-100'
                    } ${
                      isSuspicious
                        ? 'bg-rose-600 text-white'
                        : isBlocked
                        ? 'bg-slate-700 text-slate-200 line-through'
                        : 'bg-white/95 dark:bg-[#0B1E33]/95 text-[#072644] dark:text-slate-100 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {loc.city.split(',')[0]}
                  </span>
                </button>
              );
            })}

            {/* Bottom Map Legend Bar */}
            <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/85 dark:bg-[#081A2E]/90 backdrop-blur-xs border border-slate-200/80 dark:border-slate-700/80 text-[10px]">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#84CC16] inline-block" />
                  Current
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0F4C81] dark:bg-sky-500 inline-block" />
                  Trusted
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block" />
                  Suspicious
                </span>
              </div>
              <span className="text-[9px] text-slate-500 dark:text-slate-400 hidden sm:inline">
                Click marker to inspect IP
              </span>
            </div>
          </div>

          {/* Selected Location Inspector Callout */}
          {selectedLocation && (
            <div
              id="selected-geo-location-card"
              className={`p-2.5 sm:p-3 rounded-xl border text-xs transition-all ${
                selectedLocation.status === 'suspicious' &&
                !blockedIps.includes(selectedLocation.ipAddress)
                  ? 'bg-rose-50/90 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/70'
                  : 'bg-white dark:bg-[#0B1E33] border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <MapPin
                      className={`w-3.5 h-3.5 shrink-0 ${
                        selectedLocation.status === 'suspicious' &&
                        !blockedIps.includes(selectedLocation.ipAddress)
                          ? 'text-rose-600 dark:text-rose-400'
                          : selectedLocation.status === 'current'
                          ? 'text-[#65A30D] dark:text-[#84CC16]'
                          : 'text-[#0F4C81] dark:text-sky-400'
                      }`}
                    />
                    <span className="font-extrabold text-[#072644] dark:text-white">
                      {selectedLocation.city}, {selectedLocation.country}
                    </span>
                    <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#0F4C81] dark:text-sky-300 tabular-nums">
                      {selectedLocation.ipAddress}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      {selectedLocation.device.includes('iPhone') ||
                      selectedLocation.device.includes('iPad') ? (
                        <Smartphone className="w-3 h-3" />
                      ) : (
                        <Laptop className="w-3 h-3" />
                      )}
                      {selectedLocation.device} ({selectedLocation.browser})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Wifi className="w-3 h-3" />
                      {selectedLocation.isp}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px]">
                      {selectedLocation.coordinates}
                    </span>
                  </div>

                  {selectedLocation.riskReason &&
                    !blockedIps.includes(selectedLocation.ipAddress) && (
                      <p className="text-[11px] font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-1 pt-0.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>{selectedLocation.riskReason}</span>
                      </p>
                    )}

                  {blockedIps.includes(selectedLocation.ipAddress) && (
                    <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1 pt-0.5">
                      <Ban className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span>IP Address Blocked — Future requests from this exit node are rejected.</span>
                    </p>
                  )}
                </div>

                {/* Action Controls for Selected IP */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {selectedLocation.status === 'suspicious' &&
                    !blockedIps.includes(selectedLocation.ipAddress) && (
                      <>
                        <button
                          type="button"
                          id="btn-block-suspicious-ip"
                          onClick={() => onBlockIp(selectedLocation)}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold flex items-center gap-1 shadow-2xs transition-colors cursor-pointer"
                        >
                          <Ban className="w-3 h-3" />
                          <span>Block IP</span>
                        </button>
                        <button
                          type="button"
                          id="btn-trust-suspicious-ip"
                          onClick={() => onTrustLocation(selectedLocation)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          It Was Me
                        </button>
                      </>
                    )}

                  {selectedLocation.sessionId &&
                    selectedLocation.status !== 'current' &&
                    activeSessionIds.includes(selectedLocation.sessionId) &&
                    onTerminateLinkedSession && (
                      <button
                        type="button"
                        onClick={() => onTerminateLinkedSession(selectedLocation.sessionId!)}
                        className="px-2.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-rose-400 text-[11px] font-bold transition-colors cursor-pointer"
                      >
                        Terminate Session
                      </button>
                    )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Ordered List of Last 5 Login IP Locations */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-2">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-1">
              <span>Last 5 Login IP Trails</span>
              <span>Status</span>
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              {lastFiveLocations.map((loc, idx) => {
                const isSelected = selectedLocation?.id === loc.id;
                const isBlocked = blockedIps.includes(loc.ipAddress);
                const isSuspicious = loc.status === 'suspicious' && !isBlocked;
                const isCurrent = loc.status === 'current';

                return (
                  <button
                    key={loc.id}
                    type="button"
                    id={`geo-log-item-${loc.id}`}
                    onClick={() => setSelectedId(loc.id)}
                    className={`w-full text-left p-2 sm:p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 sm:gap-2.5 cursor-pointer ${
                      isSelected
                        ? isSuspicious
                          ? 'border-rose-400 bg-rose-50/90 dark:bg-rose-950/40 ring-1 ring-rose-400/40 shadow-2xs'
                          : 'border-[#0F4C81] dark:border-[#84CC16] bg-white dark:bg-[#0B1E33] ring-1 ring-[#0F4C81]/25 dark:ring-[#84CC16]/30 shadow-2xs'
                        : 'border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#0B1E33]/60 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center shrink-0 ${
                          isBlocked
                            ? 'bg-slate-400 text-white'
                            : isSuspicious
                            ? 'bg-rose-600 text-white'
                            : isCurrent
                            ? 'bg-[#84CC16] text-[#072644]'
                            : 'bg-[#0F4C81]/15 text-[#0F4C81] dark:bg-sky-500/20 dark:text-sky-300'
                        }`}
                      >
                        {isSuspicious ? '!' : idx + 1}
                      </span>

                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#072644] dark:text-white truncate">
                          {loc.city}, {loc.country}
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                          <span className="font-mono font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                            {loc.ipAddress}
                          </span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-0.5 truncate">
                            <Clock className="w-2.5 h-2.5 shrink-0" />
                            {loc.timestamp}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        isBlocked
                          ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          : isSuspicious
                          ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                          : isCurrent
                          ? 'bg-[#84CC16]/20 text-[#65A30D] dark:text-[#84CC16]'
                          : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {isBlocked
                        ? 'Blocked'
                        : isSuspicious
                        ? 'Suspicious'
                        : isCurrent
                        ? 'Current'
                        : 'Verified'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Geo Verification Summary Tip */}
          <div className="p-2.5 rounded-xl bg-white/70 dark:bg-[#0B1E33]/60 border border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#0F4C81] dark:text-[#84CC16] shrink-0" />
            <span>
              Distance velocity checks automatically flag logins originating outside your approved branch corridors.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
