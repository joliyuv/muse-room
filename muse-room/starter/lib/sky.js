// The real time and weather of one place. No key, no phone location: the place is written into room.js.
// Weather data by Open-Meteo.com (CC BY 4.0). The free service is for non-commercial use: https://open-meteo.com/en/terms
export const EVERY = 30 * 60e3, RETRY = 5 * 60e3, WAIT = 8000;

// WMO weather codes as listed in the Open-Meteo docs -> what the room can show
export const kindOf = c => c === 0 || c === 1 ? 'sunny' : [2, 3, 45, 48].includes(c) ? 'cloudy' : c >= 71 && c <= 77 || c === 85 || c === 86 ? 'snow' : c >= 51 && c <= 67 || c >= 80 && c <= 82 || c >= 95 && c <= 99 ? 'rain' : null;

// hours since midnight. Without a usable sunrise and sunset (no answer, polar day or night) fixed hours are used
export const segmentOf = (h, rise, set) => {
  if (!(set - rise > 1 && rise > 0 && set < 24)) return h >= 6 && h < 10 ? 'morning' : h >= 10 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'evening' : 'night';
  const mid = (rise + set) / 2; if (h < rise - .5 || h >= set + 1) return 'night';
  return h < Math.min(rise + 3, mid) ? 'morning' : h >= Math.max(set - 1.5, mid) ? 'evening' : 'day';
};

// the wall clock of that place, whatever the phone is set to. d: Date -> a Date whose local fields read as the place's time
export const clockIn = (zone, d = new Date()) => {
  if (!zone) return d;
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(d).map(x => [x.type, +x.value]));
    return new Date(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  } catch { return d; }
};

const hours = s => { const m = /T(\d+):(\d+)/.exec(s || ''); return m ? +m[1] + m[2] / 60 : NaN; };

// place: { name, lat, lon, zone } or null. last: what was saved the time before. changed(): called after a new answer
export function createSky({ place, last, changed }) {
  const key = place && `${place.lat},${place.lon}`; let data = last && last.key === key && Number.isFinite(last.at) && last.at <= Date.now() ? last : null, next = 0, busy = false;
  const ask = async () => {
    if (!place || busy) return; busy = true; const stop = new AbortController(), t = setTimeout(() => stop.abort(), WAIT);
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&current=weather_code&daily=sunrise,sunset&timezone=auto&forecast_days=1`, { signal: stop.signal });
      if (!r.ok) throw Error(r.status); const j = await r.json(), kind = kindOf(j.current?.weather_code); if (!kind) throw Error('unknown weather code');
      data = { key, kind, rise: hours(j.daily?.sunrise?.[0]), set: hours(j.daily?.sunset?.[0]), at: Date.now() }; next = Date.now() + EVERY; changed();
    } catch { next = Date.now() + RETRY; }                      // no network or not allowed: the room goes on with what it has
    finally { clearTimeout(t); busy = false; }
  };
  return { check: () => { if (place && Date.now() >= next) ask(); }, now: d => clockIn(place?.zone, d), segment: h => segmentOf(h, data?.rise, data?.set), get last() { return data; } };
}
