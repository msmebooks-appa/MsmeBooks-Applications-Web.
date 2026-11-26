export type ThemePreference = 'light' | 'dark' | 'auto';
export type AutoThemeSource = 'system-time' | 'solar';

export interface SolarLocation {
  latitude: number;
  longitude: number;
  label: string;
  isGps: boolean;
}

export interface ApiSolarWindow {
  dateKey: string;
  sunriseIso: string;
  sunsetIso: string;
  latRounded: number;
  lngRounded: number;
}

export interface AutoThemeResolution {
  isDark: boolean;
  source: AutoThemeSource;
  sunriseLabel: string;
  sunsetLabel: string;
  scheduleWindowLabel: string;
  nextTransitionLabel: string;
  locationLabel: string;
  isLiveApiData: boolean;
}

const TIMEZONE_COORDS: Record<string, { lat: number; lng: number; label: string }> = {
  'Africa/Lagos': { lat: 6.5244, lng: 3.3792, label: 'Lagos (WAT)' },
  'Africa/Abuja': { lat: 9.0765, lng: 7.3986, label: 'Abuja (WAT)' },
  'Africa/Nairobi': { lat: -1.2921, lng: 36.8219, label: 'Nairobi (EAT)' },
  'Africa/Accra': { lat: 5.6037, lng: -0.187, label: 'Accra (GMT)' },
  'Africa/Johannesburg': { lat: -26.2041, lng: 28.0473, label: 'Johannesburg (SAST)' },
  'Africa/Cairo': { lat: 30.0444, lng: 31.2357, label: 'Cairo (EET)' },
  'Africa/Casablanca': { lat: 33.5731, lng: -7.5898, label: 'Casablanca (WET)' },
  'Europe/London': { lat: 51.5074, lng: -0.1278, label: 'London (UK)' },
  'Europe/Paris': { lat: 48.8566, lng: 2.3522, label: 'Paris (CET)' },
  'Europe/Berlin': { lat: 52.52, lng: 13.405, label: 'Berlin (CET)' },
  'America/New_York': { lat: 40.7128, lng: -74.006, label: 'New York (ET)' },
  'America/Chicago': { lat: 41.8781, lng: -87.6298, label: 'Chicago (CT)' },
  'America/Denver': { lat: 39.7392, lng: -104.9903, label: 'Denver (MT)' },
  'America/Los_Angeles': { lat: 34.0522, lng: -118.2437, label: 'Los Angeles (PT)' },
  'America/Toronto': { lat: 43.6532, lng: -79.3832, label: 'Toronto (ET)' },
  'America/Sao_Paulo': { lat: -23.5505, lng: -46.6333, label: 'São Paulo (BRT)' },
  'Asia/Dubai': { lat: 25.2048, lng: 55.2708, label: 'Dubai (GST)' },
  'Asia/Kolkata': { lat: 19.076, lng: 72.8777, label: 'Mumbai (IST)' },
  'Asia/Singapore': { lat: 1.3521, lng: 103.8198, label: 'Singapore (SGT)' },
  'Asia/Tokyo': { lat: 35.6762, lng: 139.6503, label: 'Tokyo (JST)' },
  'Australia/Sydney': { lat: -33.8688, lng: 151.2093, label: 'Sydney (AEST)' },
};

export function getLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatTimeShort(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function inferLocationFromTimezone(): SolarLocation {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && TIMEZONE_COORDS[tz]) {
      const match = TIMEZONE_COORDS[tz];
      return {
        latitude: match.lat,
        longitude: match.lng,
        label: match.label,
        isGps: false,
      };
    }
    const offsetMinutes = -new Date().getTimezoneOffset();
    const estimatedLng = Math.max(-180, Math.min(180, offsetMinutes / 4));
    const cityLabel = tz ? tz.split('/').pop()?.replace(/_/g, ' ') || 'Local Timezone' : 'Local Timezone';
    return {
      latitude: 20,
      longitude: Number(estimatedLng.toFixed(2)),
      label: cityLabel,
      isGps: false,
    };
  } catch {
    return {
      latitude: 6.5244,
      longitude: 3.3792,
      label: 'Local Region',
      isGps: false,
    };
  }
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * Computes approximate local sunrise & sunset Date objects for a given calendar day
 * using the NOAA solar position algorithm. Works cleanly offline across latitudes.
 */
export function calculateSolarTimes(
  referenceDate: Date,
  latitude: number,
  longitude: number
): { sunrise: Date; sunset: Date } {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const day = referenceDate.getDate();

  const startOfYear = new Date(year, 0, 0);
  const diff = new Date(year, month, day).getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / 86400000);

  const zenith = 90.833; // official sunrise/sunset atmospheric refraction zenith
  const lngHour = longitude / 15;

  const computeEventUtcHours = (isSunrise: boolean): number | null => {
    const t = dayOfYear + ((isSunrise ? 6 : 18) - lngHour) / 24;
    const M = 0.9856 * t - 3.289;
    let L =
      M +
      1.916 * Math.sin(degToRad(M)) +
      0.02 * Math.sin(degToRad(2 * M)) +
      282.634;
    L = ((L % 360) + 360) % 360;

    let RA = radToDeg(Math.atan(0.91764 * Math.tan(degToRad(L))));
    RA = ((RA % 360) + 360) % 360;
    const Lquadrant = Math.floor(L / 90) * 90;
    const RAquadrant = Math.floor(RA / 90) * 90;
    RA = (RA + (Lquadrant - RAquadrant)) / 15;

    const sinDec = 0.39782 * Math.sin(degToRad(L));
    const cosDec = Math.cos(Math.asin(sinDec));

    const cosH =
      (Math.cos(degToRad(zenith)) - sinDec * Math.sin(degToRad(latitude))) /
      (cosDec * Math.cos(degToRad(latitude)));

    if (cosH > 1 || cosH < -1) {
      return null;
    }

    let H = isSunrise
      ? 360 - radToDeg(Math.acos(cosH))
      : radToDeg(Math.acos(cosH));
    H /= 15;

    const T = H + RA - 0.06571 * t - 6.622;
    let UT = T - lngHour;
    UT = ((UT % 24) + 24) % 24;

    return UT;
  };

  const localStartOfDay = new Date(year, month, day, 0, 0, 0, 0);
  const localOffsetHours = -localStartOfDay.getTimezoneOffset() / 60;

  const sunriseUtcHours = computeEventUtcHours(true);
  const sunsetUtcHours = computeEventUtcHours(false);

  const fallbackSunrise = new Date(year, month, day, 6, 30, 0, 0);
  const fallbackSunset = new Date(year, month, day, 18, 30, 0, 0);

  if (sunriseUtcHours === null || sunsetUtcHours === null) {
    return { sunrise: fallbackSunrise, sunset: fallbackSunset };
  }

  const sunriseLocalHours = ((sunriseUtcHours + localOffsetHours) % 24 + 24) % 24;
  const sunsetLocalHours = ((sunsetUtcHours + localOffsetHours) % 24 + 24) % 24;

  const sunrise = new Date(
    localStartOfDay.getTime() + Math.round(sunriseLocalHours * 60 * 60 * 1000)
  );
  let sunset = new Date(
    localStartOfDay.getTime() + Math.round(sunsetLocalHours * 60 * 60 * 1000)
  );

  if (sunset.getTime() <= sunrise.getTime()) {
    sunset = new Date(sunset.getTime() + 24 * 60 * 60 * 1000);
  }

  return { sunrise, sunset };
}

export async function fetchLiveSunriseSunset(
  latitude: number,
  longitude: number
): Promise<ApiSolarWindow | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const todayKey = getLocalDateKey(new Date());
    const url = `https://api.sunrise-sunset.org/json?lat=${encodeURIComponent(
      latitude.toFixed(4)
    )}&lng=${encodeURIComponent(longitude.toFixed(4))}&date=${todayKey}&formatted=0`;
    const resp = await fetch(url, { signal: controller.signal });
    if (!resp.ok) return null;
    const data = await resp.json();
    if (
      data?.status === 'OK' &&
      typeof data?.results?.sunrise === 'string' &&
      typeof data?.results?.sunset === 'string'
    ) {
      return {
        dateKey: todayKey,
        sunriseIso: data.results.sunrise,
        sunsetIso: data.results.sunset,
        latRounded: Number(latitude.toFixed(2)),
        lngRounded: Number(longitude.toFixed(2)),
      };
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function projectToLocalDay(sourceDate: Date, referenceNow: Date): Date {
  return new Date(
    referenceNow.getFullYear(),
    referenceNow.getMonth(),
    referenceNow.getDate(),
    sourceDate.getHours(),
    sourceDate.getMinutes(),
    sourceDate.getSeconds(),
    0
  );
}

export function resolveAutoThemeState(
  source: AutoThemeSource,
  now: Date,
  location: SolarLocation,
  apiSolarWindow?: ApiSolarWindow | null
): AutoThemeResolution {
  if (source === 'system-time') {
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 6, 0, 0, 0);
    const nightStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 19, 0, 0, 0);
    const isDaytime = now >= dayStart && now < nightStart;
    const isDark = !isDaytime;
    const sunriseLabel = formatTimeShort(dayStart);
    const sunsetLabel = formatTimeShort(nightStart);

    return {
      isDark,
      source: 'system-time',
      sunriseLabel,
      sunsetLabel,
      scheduleWindowLabel: `${sunriseLabel} – ${sunsetLabel}`,
      nextTransitionLabel: isDark
        ? `Light at ${sunriseLabel}`
        : `Dark at ${sunsetLabel}`,
      locationLabel: 'System Clock',
      isLiveApiData: false,
    };
  }

  const todayKey = getLocalDateKey(now);
  const latRounded = Number(location.latitude.toFixed(2));
  const lngRounded = Number(location.longitude.toFixed(2));
  const hasMatchingApiData =
    Boolean(apiSolarWindow) &&
    apiSolarWindow!.dateKey === todayKey &&
    apiSolarWindow!.latRounded === latRounded &&
    apiSolarWindow!.lngRounded === lngRounded;

  let sunrise: Date;
  let sunset: Date;
  let isLiveApiData = false;

  if (hasMatchingApiData && apiSolarWindow) {
    const parsedRise = new Date(apiSolarWindow.sunriseIso);
    const parsedSet = new Date(apiSolarWindow.sunsetIso);
    if (!Number.isNaN(parsedRise.getTime()) && !Number.isNaN(parsedSet.getTime())) {
      sunrise = projectToLocalDay(parsedRise, now);
      sunset = projectToLocalDay(parsedSet, now);
      if (sunset.getTime() <= sunrise.getTime()) {
        sunset = new Date(sunset.getTime() + 24 * 60 * 60 * 1000);
      }
      isLiveApiData = true;
    } else {
      ({ sunrise, sunset } = calculateSolarTimes(now, location.latitude, location.longitude));
    }
  } else {
    ({ sunrise, sunset } = calculateSolarTimes(now, location.latitude, location.longitude));
  }

  const isDaytime = now >= sunrise && now < sunset;
  const isDark = !isDaytime;
  const sunriseLabel = formatTimeShort(sunrise);
  const sunsetLabel = formatTimeShort(sunset);

  return {
    isDark,
    source: 'solar',
    sunriseLabel,
    sunsetLabel,
    scheduleWindowLabel: `${sunriseLabel} – ${sunsetLabel}`,
    nextTransitionLabel: isDark
      ? `Light at ${sunriseLabel}`
      : `Dark at ${sunsetLabel}`,
    locationLabel: location.label,
    isLiveApiData,
  };
}
