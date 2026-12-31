// node place.mjs 上海        or  node place.mjs "Paris"
// Finds a city and prints the line for room.js. Show the user country and region first: many cities share a name.
const name = process.argv.slice(2).join(' '); if (!name) { console.log('node place.mjs <city>'); process.exit(1); }
const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=5&language=' + (/[\u4e00-\u9fff]/.test(name) ? 'zh' : 'en') + '&name=' + encodeURIComponent(name), { signal: AbortSignal.timeout(10000) }).catch(e => { console.log('no answer:', e.message); process.exit(1); });
const { results = [] } = await r.json(); if (!results.length) { console.log('not found. Try only the city name, without the country'); process.exit(1); }
const near = x => Math.round(x * 10) / 10;   // about 10 km: enough for the weather, and not an address
for (const p of results) console.log(`${[p.name, p.admin1, p.country].filter(Boolean).join(', ')}\n  const HOME = ${JSON.stringify({ name: p.name, lat: near(p.latitude), lon: near(p.longitude), zone: p.timezone })};`);
