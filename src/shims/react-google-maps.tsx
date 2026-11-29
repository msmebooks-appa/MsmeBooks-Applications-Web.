import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

export interface LatLngLiteral {
  lat: number;
  lng: number;
}

interface MapController {
  panTo: (pos: LatLngLiteral) => void;
  setZoom: (zoom: number) => void;
  getCenter: () => LatLngLiteral;
  getZoom: () => number;
}

interface MapInternalContextValue {
  controller: MapController;
  center: LatLngLiteral;
  zoom: number;
  project: (pos: LatLngLiteral) => { x: number; y: number };
}

const MapInternalContext = createContext<MapInternalContextValue | null>(null);

const REFERENCE_CITIES: Array<{ name: string; lat: number; lng: number }> = [
  { name: 'Lagos', lat: 6.5244, lng: 3.3792 },
  { name: 'Ibadan', lat: 7.3775, lng: 3.947 },
  { name: 'Abuja', lat: 9.0765, lng: 7.3986 },
  { name: 'Port Harcourt', lat: 4.8156, lng: 7.0498 },
  { name: 'Enugu', lat: 6.4584, lng: 7.5464 },
  { name: 'Kano', lat: 12.0022, lng: 8.592 },
  { name: 'Kaduna', lat: 10.5105, lng: 7.4165 },
  { name: 'Benin City', lat: 6.335, lng: 5.6037 },
  { name: 'Accra', lat: 5.6037, lng: -0.187 },
];

export const APIProvider: React.FC<{
  apiKey?: string;
  children?: React.ReactNode;
}> = ({ children }) => <>{children}</>;

export const useMap = (): MapController | null => {
  const ctx = useContext(MapInternalContext);
  return ctx?.controller ?? null;
};

interface MapProps {
  mapId?: string;
  defaultCenter?: LatLngLiteral;
  defaultZoom?: number;
  mapTypeId?: 'roadmap' | 'satellite' | 'hybrid' | 'terrain' | string;
  gestureHandling?: string;
  disableDefaultUI?: boolean;
  internalUsageAttributionIds?: string[];
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export const Map: React.FC<MapProps> = ({
  defaultCenter = { lat: 8.9, lng: 7.2 },
  defaultZoom = 6,
  mapTypeId = 'roadmap',
  className = '',
  style,
  children,
}) => {
  const [center, setCenter] = useState<LatLngLiteral>(defaultCenter);
  const [zoom, setZoomState] = useState<number>(defaultZoom);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; startCenter: LatLngLiteral }>({
    active: false,
    startX: 0,
    startY: 0,
    startCenter: defaultCenter,
  });

  const panTo = useCallback((pos: LatLngLiteral) => {
    setCenter({ lat: pos.lat, lng: pos.lng });
  }, []);

  const setZoom = useCallback((next: number) => {
    setZoomState(Math.max(4, Math.min(16, next)));
  }, []);

  const controller = useMemo<MapController>(
    () => ({
      panTo,
      setZoom,
      getCenter: () => center,
      getZoom: () => zoom,
    }),
    [panTo, setZoom, center, zoom]
  );

  // Mercator pixel offset relative to container center (50%, 50%)
  const project = useCallback(
    (pos: LatLngLiteral) => {
      const scale = (256 * Math.pow(2, zoom)) / 360;
      const latFactor = Math.cos((center.lat * Math.PI) / 180) || 1;
      const x = (pos.lng - center.lng) * scale * latFactor;
      const y = -(pos.lat - center.lat) * scale;
      return { x, y };
    },
    [center, zoom]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a, input, [data-map-interactive="true"]')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startCenter: center,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const scale = (256 * Math.pow(2, zoom)) / 360;
    const latFactor = Math.cos((dragRef.current.startCenter.lat * Math.PI) / 180) || 1;
    setCenter({
      lat: dragRef.current.startCenter.lat + dy / scale,
      lng: dragRef.current.startCenter.lng - dx / (scale * latFactor),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const isSatellite = mapTypeId === 'hybrid' || mapTypeId === 'satellite';

  const contextValue = useMemo<MapInternalContextValue>(
    () => ({ controller, center, zoom, project }),
    [controller, center, zoom, project]
  );

  return (
    <MapInternalContext.Provider value={contextValue}>
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`relative overflow-hidden select-none cursor-grab active:cursor-grabbing ${className}`}
        style={{
          minHeight: '100%',
          background: isSatellite
            ? 'radial-gradient(circle at 42% 38%, #1e3a34 0%, #10252b 48%, #0a1929 100%)'
            : 'linear-gradient(180deg, #eef5fb 0%, #e5eff9 52%, #d4e6f7 100%)',
          ...style,
        }}
      >
        {/* Subtle cartographic coordinate grid */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: isSatellite
              ? 'linear-gradient(to right, rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.12) 1px, transparent 1px)'
              : 'linear-gradient(to right, rgba(15,76,129,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,76,129,0.08) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />

        {/* Stylized West Africa / Gulf of Guinea coastal backdrop */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 700"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-80"
        >
          <path
            d="M -40 0 L 1040 0 L 1040 530 C 900 545, 760 560, 640 520 C 520 480, 410 470, 290 500 C 170 530, 80 515, -40 490 Z"
            fill={isSatellite ? 'rgba(34, 84, 61, 0.42)' : 'rgba(255, 255, 255, 0.65)'}
            stroke={isSatellite ? 'rgba(132, 204, 22, 0.25)' : 'rgba(15, 76, 129, 0.16)'}
            strokeWidth="2"
          />
          {/* Stylized highway arteries */}
          <path
            d="M 220 470 Q 420 350 560 290 T 760 170 M 560 290 Q 600 410 580 515 M 220 470 Q 340 430 580 515"
            fill="none"
            stroke={isSatellite ? 'rgba(250, 204, 21, 0.22)' : 'rgba(15, 76, 129, 0.18)'}
            strokeWidth="2"
            strokeDasharray="6 6"
          />
        </svg>

        {/* Reference city labels */}
        {REFERENCE_CITIES.map((city) => {
          const { x, y } = project(city);
          return (
            <div
              key={city.name}
              aria-hidden="true"
              className="absolute pointer-events-none flex items-center gap-1 -translate-x-1/2 -translate-y-1/2"
              style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isSatellite ? 'bg-slate-300/70' : 'bg-slate-400/80'
                }`}
              />
              <span
                className={`text-[10px] font-bold tracking-wide uppercase whitespace-nowrap ${
                  isSatellite ? 'text-slate-200/75' : 'text-slate-500/85'
                }`}
              >
                {city.name}
              </span>
            </div>
          );
        })}

        {/* Markers & InfoWindows */}
        <div className="absolute inset-0">{children}</div>

        {/* Zoom & Telemetry Map Controls */}
        <div
          data-map-interactive="true"
          className="absolute top-3 left-3 z-20 px-2.5 py-1.5 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur border border-slate-200/80 dark:border-slate-700/80 shadow-xs text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-2"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>MsmeBooks Fleet Geo-Canvas · {isSatellite ? 'Satellite' : 'Roadmap'} · Z{zoom}</span>
        </div>

        <div
          data-map-interactive="true"
          className="absolute bottom-4 right-4 z-20 flex flex-col bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 rounded-xl shadow-md overflow-hidden"
        >
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => setZoom(zoom + 1)}
            className="w-8 h-8 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-base cursor-pointer"
          >
            +
          </button>
          <div className="h-px bg-slate-200 dark:bg-slate-700" />
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => setZoom(zoom - 1)}
            className="w-8 h-8 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-base cursor-pointer"
          >
            −
          </button>
        </div>
      </div>
    </MapInternalContext.Provider>
  );
};

export const AdvancedMarker: React.FC<{
  position: LatLngLiteral;
  title?: string;
  onClick?: () => void;
  children?: React.ReactNode;
}> = ({ position, title, onClick, children }) => {
  const ctx = useContext(MapInternalContext);
  if (!ctx) return null;
  const { x, y } = ctx.project(position);

  return (
    <button
      type="button"
      data-map-interactive="true"
      title={title}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      className="absolute -translate-x-1/2 -translate-y-full z-10 hover:z-30 transition-transform duration-150 hover:scale-110 cursor-pointer bg-transparent border-0 p-0"
      style={{
        left: `calc(50% + ${x}px)`,
        top: `calc(50% + ${y}px)`,
      }}
    >
      {children}
    </button>
  );
};

export const Pin: React.FC<{
  background?: string;
  borderColor?: string;
  glyphColor?: string;
  scale?: number;
  children?: React.ReactNode;
}> = ({
  background = '#10b981',
  borderColor = '#047857',
  glyphColor = '#ffffff',
  scale = 1,
  children,
}) => (
  <div
    className="relative flex flex-col items-center"
    style={{ transform: `scale(${scale})`, transformOrigin: 'bottom center' }}
  >
    <div
      className="w-7 h-7 rounded-full flex items-center justify-center shadow-md border-2"
      style={{ backgroundColor: background, borderColor, color: glyphColor }}
    >
      {children}
    </div>
    <div
      className="w-0 h-0 -mt-0.5"
      style={{
        borderLeft: '5px solid transparent',
        borderRight: '5px solid transparent',
        borderTop: `7px solid ${borderColor}`,
      }}
    />
  </div>
);

export const InfoWindow: React.FC<{
  position: LatLngLiteral;
  onCloseClick?: () => void;
  maxWidth?: number;
  children?: React.ReactNode;
}> = ({ onCloseClick, maxWidth = 340, children }) => {
  return (
    <div
      data-map-interactive="true"
      onClick={(e) => e.stopPropagation()}
      className="absolute left-1/2 bottom-4 -translate-x-1/2 z-30 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
      style={{ width: `min(${maxWidth}px, calc(100% - 24px))` }}
    >
      {onCloseClick && (
        <button
          type="button"
          aria-label="Close terminal details"
          onClick={onCloseClick}
          className="absolute top-2 right-2 z-10 w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-bold cursor-pointer"
        >
          ×
        </button>
      )}
      <div className="max-h-[340px] overflow-y-auto pr-2">{children}</div>
    </div>
  );
};
