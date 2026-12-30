import citiesRaw from '../../../../assets/globe/cities.json?raw';

/**
 * CITIES AND THE TIME ZONES PEOPLE KNOW BY NAME, for sign-up's second step (the owner's
 * draft, 2026-12-30). 264 cities; every clock is read from the browser's own time zone
 * data, so summer time is right without us keeping any of it.
 */
const D = JSON.parse(citiesRaw) as { cc: string[]; zones: string[]; cities: [string, number, number, number, number][] };

/** A point on a unit sphere: x east, y north, z toward you at 0, 0. */
export type Vec = [number, number, number];
export function vec(la: number, lo: number): Vec {
  const a = (la * Math.PI) / 180;
  const b = (lo * Math.PI) / 180;
  return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)];
}

export type City = {
  i: number;
  name: string;
  /** Two letters, as `world.json` has its countries. */
  cc: string;
  land: string;
  lat: number;
  lon: number;
  /** IANA: "Africa/Lagos". */
  zone: string;
  v: Vec;
  /** Where its flag is on the sheet: column and row. */
  flag: [number, number];
  key: string;
  landKey: string;
};
export type Zone = { name: string; key: string; cities: City[]; off: number };
/** A run of the list. `plain`: not one clock, so each row gives its own time. */
export type Section = { name?: string; plain?: boolean; cities: City[] };

const fold = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'.]/g, '').toLowerCase();
const lands = new Intl.DisplayNames(['en'], { type: 'region' });
export const landName = (cc: string) => lands.of(cc) ?? cc;

export const CITIES: City[] = D.cities.map(([name, c, lat, lon, z], i) => {
  const land = landName(D.cc[c]);
  return { i, name, cc: D.cc[c], land, lat, lon, zone: D.zones[z], v: vec(lat, lon), flag: [c % 16, Math.floor(c / 16)], key: fold(name), landKey: fold(land) };
});
export const cityNamed = (n: string | null) => CITIES.find((c) => c.name === n);
const all = (list: string) => list.split(',').map((n) => cityNamed(n)).filter((c): c is City => Boolean(c));

/** Where the globe's lines lead: the cities we start with. */
export const COHORT = all('Lagos,London,New York,San Francisco,Amsterdam,Berlin,Singapore,Tokyo,Bangalore,Cape Town,Paris,São Paulo');

const clocks: Record<string, Intl.DateTimeFormat> = {};
export const timeIn = (zone: string) =>
  (clocks[zone] ??= new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' })).format(new Date());

/** Hours from UTC, today. */
export function offsetOf(zone: string) {
  const now = new Date();
  const at = (z: string) => Date.parse(now.toLocaleString('en-US', { timeZone: z }));
  return Math.round((at(zone) - at('UTC')) / 9e5) / 4;
}
const signed = (o: number) => `${o < 0 ? '-' : '+'}${Math.floor(Math.abs(o))}${o % 1 ? `:${Math.abs(o % 1) * 60}` : ''}`;
export const gmtOf = (zone: string) => `GMT${signed(offsetOf(zone))}`;
/** What is saved on the profile: "EST (UTC-5)", the shape it has always had. */
export function savedZone(zone: string) {
  const short = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'short' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName')?.value;
  return `${short ?? gmtOf(zone)} (UTC${signed(offsetOf(zone))})`;
}

/** Names some browsers still use for a zone that has been renamed. */
const OLD: Record<string, string> = {
  'Asia/Calcutta': 'Asia/Kolkata', 'Asia/Saigon': 'Asia/Ho_Chi_Minh', 'Europe/Kiev': 'Europe/Kyiv', 'Asia/Katmandu': 'Asia/Kathmandu',
  'Asia/Rangoon': 'Asia/Yangon', 'America/Buenos_Aires': 'America/Argentina/Buenos_Aires',
};
/** WHERE YOU PROBABLY ARE: the city your own clock's zone is named after. It is read off
 *  the clock, so it needs no permission and is only ever a guess. */
export function guessCity(): City | undefined {
  const own = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const z = OLD[own] ?? own ?? '';
  const same = CITIES.filter((c) => c.zone === z);
  const tail = fold((z.split('/').pop() ?? '').replace(/_/g, ' '));
  return same.find((c) => c.key.startsWith(tail)) ?? same[0];
}

/** Every city in one keeps the same clock all year. */
const ZONES: Zone[] = [
  'Hawaii Time:Honolulu',
  'Alaska Time:Anchorage',
  'Pacific Time:Los Angeles,San Francisco,Seattle',
  'British Columbia:Vancouver',
  'Mountain Time:Denver,Salt Lake City',
  'Alberta:Calgary',
  'Central Time:Chicago,Austin,Dallas,Houston',
  'Mexico:Mexico City,Guadalajara',
  'Eastern Time:New York,Boston,Miami,Toronto,Washington DC',
  'Colombia and Peru:Bogotá,Lima',
  'Atlantic Time:Halifax',
  'Chile:Santiago',
  'Brazil and Argentina:São Paulo,Rio de Janeiro,Buenos Aires',
  'Greenwich Mean Time:Accra,Dakar,Abidjan',
  'UK, Ireland and Portugal:London,Manchester,Dublin,Lisbon',
  'West Africa Time:Lagos,Abuja,Port Harcourt',
  'Central European Time:Paris,Berlin,Amsterdam,Madrid,Rome,Stockholm,Zürich',
  'Southern Africa:Cape Town,Johannesburg,Harare',
  'Eastern European Time:Athens,Helsinki,Bucharest,Kyiv',
  'Egypt:Cairo',
  'East Africa Time:Nairobi,Addis Ababa,Kampala',
  'Arabia and Türkiye:Istanbul,Riyadh,Doha',
  'Moscow Time:Moscow',
  'Iran:Tehran',
  'Gulf Time:Dubai,Abu Dhabi',
  'Pakistan:Karachi,Lahore',
  'India Time:Bangalore,Mumbai,Delhi,Hyderabad',
  'Bangladesh:Dhaka',
  'Indochina Time:Bangkok,Hanoi,Ho Chi Minh City,Jakarta',
  'China and Singapore:Singapore,Hong Kong,Shanghai,Taipei,Kuala Lumpur,Manila',
  'Western Australia:Perth',
  'Japan and Korea:Tokyo,Osaka,Seoul',
  'Eastern Australia:Sydney,Melbourne',
  'New Zealand:Auckland',
].map((z) => {
  const [name, list] = z.split(':');
  const cities = all(list);
  return { name, key: fold(name), cities, off: offsetOf(cities[0].zone) };
}).sort((a, b) => a.off - b.off);

/** What people type for a time zone. One that means several places lists them all, so
 *  nobody is guessed into the wrong one. */
const SHORT: Record<string, Section[]> = {};
[
  'EST EDT ET=Eastern Time:New York,Toronto,Miami,Boston,Washington DC',
  'CST CDT CT=Central Time:Chicago,Dallas,Houston,Austin',
  'CST=China:Shanghai,Beijing',
  'CST CDT=Cuba:Havana',
  'MST MDT MT=Mountain Time:Denver,Salt Lake City',
  'MST=Arizona:Phoenix',
  'MST MDT MT=Alberta:Calgary',
  'PST PDT PT=Pacific Time:Los Angeles,San Francisco,Seattle',
  'PST PDT PT=British Columbia:Vancouver',
  'PST PHT PHST=Philippines:Manila',
  'PST PKT=Pakistan:Karachi,Lahore',
  'AKST AKDT=Alaska Time:Anchorage',
  'HST=Hawaii Time:Honolulu',
  'AST ADT=Atlantic Time:Halifax',
  'AST=Arabia:Riyadh,Doha',
  'BRT=Brazil:São Paulo,Rio de Janeiro',
  'ART=Argentina:Buenos Aires',
  'CLT CLST=Chile:Santiago',
  'COT=Colombia:Bogotá',
  'PET=Peru:Lima',
  'GMT=Greenwich Mean Time:Accra,Dakar,Abidjan',
  'GMT BST=United Kingdom:London,Manchester',
  'BST=Bangladesh:Dhaka',
  'IST=India:Delhi,Mumbai,Bangalore',
  'IST=Ireland:Dublin',
  'IST=Israel:Tel Aviv,Jerusalem',
  'WET WEST=Portugal:Lisbon',
  'CET CEST=Central European Time:Paris,Berlin,Amsterdam,Madrid,Rome',
  'EET EEST=Eastern European Time:Athens,Helsinki,Bucharest,Kyiv',
  'WAT=West Africa Time:Lagos,Abuja,Port Harcourt',
  'CAT=Central Africa Time:Harare,Lusaka,Kigali',
  'SAST=South Africa:Cape Town,Johannesburg',
  'EAT=East Africa Time:Nairobi,Addis Ababa,Kampala',
  'MSK=Moscow Time:Moscow',
  'TRT=Türkiye:Istanbul',
  'IRST=Iran:Tehran',
  'GST=Gulf Time:Dubai,Abu Dhabi',
  'NPT=Nepal:Kathmandu',
  'ICT=Indochina Time:Bangkok,Hanoi,Ho Chi Minh City',
  'WIB=Western Indonesia:Jakarta',
  'SGT=Singapore:Singapore',
  'HKT=Hong Kong:Hong Kong',
  'MYT=Malaysia:Kuala Lumpur',
  'AWST=Western Australia:Perth',
  'JST=Japan:Tokyo,Osaka',
  'KST=Korea:Seoul',
  'ACST ACDT=Central Australia:Adelaide',
  'AEST AEDT=Eastern Australia:Sydney,Melbourne',
  'AEST=Queensland:Brisbane',
  'NZST NZDT=New Zealand:Auckland',
].forEach((x) => {
  const [codes, rest] = x.split('=');
  const [name, list] = rest.split(':');
  for (const k of codes.split(' ')) (SHORT[k.toLowerCase()] ??= []).push({ name, cities: all(list) });
});

const zoneOf: Record<string, Zone> = {};
for (const z of ZONES) for (const c of z.cities) zoneOf[c.zone] ??= z;

/** THE LIST: every zone, west to east, with yours in it wherever you are. */
export function everyZone(me?: City): Section[] {
  if (!me) return ZONES;
  const z = zoneOf[me.zone];
  if (!z) return [...ZONES, { name: me.land, key: '', cities: [me], off: offsetOf(me.zone) }].sort((a, b) => a.off - b.off);
  return z.cities.includes(me) ? ZONES : ZONES.map((x) => (x === z ? { ...z, cities: [me, ...z.cities] } : x));
}

/** The best matches for what is typed: a city, a country, a zone, "EST" or "GMT+1". */
export function findZones(typed: string, me?: City): Section[] {
  const q = fold(typed.trim()).replace(/^utc/, 'gmt').replace(/\s*([+-])\s*/, '$1');
  if (!q) return everyZone(me);
  const exact = /^gmt[+-]/.test(q);
  const score = (c: City) => {
    if (exact) return gmtOf(c.zone).toLowerCase() === q ? 0 : 9;
    if (c.key.startsWith(q)) return 0;
    if (c.key.split(' ').some((w) => w.startsWith(q))) return 1;
    if (c.landKey.startsWith(q)) return 2;
    return zoneOf[c.zone]?.key.split(' ').some((_, i, ws) => ws.slice(i).join(' ').startsWith(q)) ? 3 : 9;
  };
  const found = CITIES.map((c) => ({ s: score(c), c }))
    .filter((x) => x.s < 9)
    .sort((a, b) => a.s - b.s || (a.s === 3 ? offsetOf(a.c.zone) - offsetOf(b.c.zone) : 0))
    .slice(0, 30)
    .map((x) => x.c);
  const known = SHORT[q];
  if (!known) return found.length ? [{ plain: true, cities: found }] : [];
  const rest = found.filter((c) => !known.some((z) => z.cities.includes(c)));
  return rest.length ? [...known, { name: 'Other matches', plain: true, cities: rest }] : known;
}
