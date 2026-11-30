/**
 * Mathematical Haversine Distance & Bhopal Geo Utilities
 * Computes exact distances in kilometers without expensive database queries
 */

// Earth's mean radius in kilometers
const EARTH_RADIUS_KM = 6371;

/**
 * Pure Mathematical Haversine Formula (Approach B)
 * Calculates great-circle distance between two GPS coordinates in kilometers.
 * Ultra-fast in-memory computation (< 0.001 ms).
 */
export const calculateHaversineDistanceKm = (lat1, lon1, lat2, lon2) => {
  if (lat1 === undefined || lon1 === undefined || lat2 === undefined || lon2 === undefined) return null;
  if (lat1 === null || lon1 === null || lat2 === null || lon2 === null) return null;

  const numLat1 = Number(lat1);
  const numLon1 = Number(lon1);
  const numLat2 = Number(lat2);
  const numLon2 = Number(lon2);

  if (isNaN(numLat1) || isNaN(numLon1) || isNaN(numLat2) || isNaN(numLon2)) return null;

  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(numLat2 - numLat1);
  const dLon = toRad(numLon2 - numLon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(numLat1)) * Math.cos(toRad(numLat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = EARTH_RADIUS_KM * c;

  // Round to 1 decimal place (e.g. 2.4 km)
  return Math.round(distance * 10) / 10;
};

/**
 * Estimates driving time in minutes based on urban road conditions
 */
export const estimateDriveMinutes = (distanceKm) => {
  if (distanceKm === null || distanceKm === undefined) return 10;
  if (distanceKm <= 0.3) return 2;
  // Average urban driving speed ~22-25 km/h + 2 min starting buffer
  return Math.max(3, Math.round(distanceKm * 2.8 + 2));
};

/**
 * Bhopal Localities Reference GPS Coordinates
 * Enables hyper-local distance calculation whether user uses browser GPS
 * or selects/types their neighborhood (e.g. "Nehru Nagar", "MP Nagar").
 */
export const BHOPAL_LOCALITIES = [
  {
    keywords: ['nehru nagar', 'kotra', 'p&t colony', 'kamla nagar'],
    name: 'Nehru Nagar',
    lat: 23.2120,
    lng: 77.3850,
  },
  {
    keywords: ['mp nagar', 'maharana pratap', 'db mall', 'db city', 'zone 1', 'zone 2', 'zone i', 'zone ii', 'press complex', 'chetak bridge'],
    name: 'MP Nagar',
    lat: 23.2330,
    lng: 77.4334,
  },
  {
    keywords: ['arera colony', 'bittan market', 'e-1', 'e-2', 'e-3', 'e-4', 'e-5', 'e-6', 'e-7', '10 no market', '10 number', 'habibganj'],
    name: 'Arera Colony & Bittan Market',
    lat: 23.2135,
    lng: 77.4280,
  },
  {
    keywords: ['gulmohar', 'e-8', 'shahpura', 'bawadiya kalan', 'trilanga'],
    name: 'Gulmohar & Shahpura',
    lat: 23.1970,
    lng: 77.4365,
  },
  {
    keywords: ['manit', 'link road 3', 'link road 1', 'link road 2', 'mata mandir', 'char imli', 'platinum plaza'],
    name: 'MANIT & Link Road',
    lat: 23.2185,
    lng: 77.4060,
  },
  {
    keywords: ['tt nagar', 'new market', 'malviya nagar', 'kotwali', 'roshanpura', 'bhadbhada road'],
    name: 'TT Nagar & New Market',
    lat: 23.2360,
    lng: 77.4010,
  },
  {
    keywords: ['kolar', 'kolar road', 'chuna bhatti', 'sarvadharma', 'danish nagar', 'manda'],
    name: 'Kolar Road',
    lat: 23.1780,
    lng: 77.4200,
  },
  {
    keywords: ['hoshangabad road', 'misrod', 'aashima mall', 'aashima', 'bagsewaniya', 'katara hills', 'barkatullah'],
    name: 'Hoshangabad Road & Misrod',
    lat: 23.1850,
    lng: 77.4450,
  },
  {
    keywords: ['vip road', 'upper lake', 'bada talab', 'koh-e-fiza', 'shyamla hills', 'van vihar'],
    name: 'VIP Road & Lake View',
    lat: 23.2505,
    lng: 77.3890,
  },
  {
    keywords: ['bairagarh', 'sant hirdaram', 'halalpur', 'sehore road'],
    name: 'Bairagarh',
    lat: 23.2720,
    lng: 77.3390,
  },
  {
    keywords: ['airport road', 'lalghati', 'gandhi nagar', 'raja bhoj'],
    name: 'Lalghati & Airport Road',
    lat: 23.2800,
    lng: 77.3600,
  },
  {
    keywords: ['old city', 'chowk', 'peer gate', 'ibrahimpura', 'nadra', 'bhopal junction', 'hamidia'],
    name: 'Old City & Railway Station',
    lat: 23.2580,
    lng: 77.4020,
  },
  {
    keywords: ['ayodhya bypass', 'bhanpur', 'chhatrapati nagar', 'karond', 'sukhi sewaniya'],
    name: 'Ayodhya Bypass & Karond',
    lat: 23.2650,
    lng: 77.4650,
  },
];

/**
 * Resolves GPS coordinates from any locality string or address
 */
export const resolveBhopalCoordinates = (text) => {
  if (!text || typeof text !== 'string') {
    return { lat: 23.2599, lng: 77.4126, name: 'Bhopal Center' };
  }

  const lower = text.toLowerCase();
  for (const loc of BHOPAL_LOCALITIES) {
    if (loc.keywords.some((k) => lower.includes(k))) {
      return { lat: loc.lat, lng: loc.lng, name: loc.name };
    }
  }

  return { lat: 23.2599, lng: 77.4126, name: 'Bhopal Center' };
};
