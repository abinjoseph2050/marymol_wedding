// Couple and event details are kept here so the invitation is simple to update.
const basePath = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
const photo = (name) => `${basePath}mary_lins_photos/${name}.jpeg`;
const qrCode = (name) => `${basePath}qr_codes/${encodeURIComponent(name)}`;

export const wedding = {
  bride: 'Marymol',
  groom: 'Lins',
  brideFull: 'Marymol Augusthy',
  groomFull: 'Lins Thomas',
  betrothalDate: '2026-12-26T11:30:00+05:30',
  weddingDate: '2026-12-29T15:00:00+05:30',
  photos: [photo(1), photo(2), photo(3), photo(4), photo(5), photo(6), photo(7), photo(8), photo(9), photo(10), photo(11)],
  betrothal: {
    date: '26 December 2026',
    time: 'Saturday · 11:30 AM',
    venue: "St. Augustine's Forane Church",
    place: 'Ramapuram',
    address: 'Ramapuram, Kottayam, Kerala',
    map: 'https://maps.app.goo.gl/jumzTqEZEsZvkaqP8',
    qrCode: qrCode("St. Augustine's Forane Church.svg"),
    mapQuery: "St Augustine's Forane Church, Ramapuram, Kottayam, Kerala",
  },
  wedding: {
    date: '29 December 2026',
    time: 'Tuesday · 3:00 PM',
    venue: 'Holy Trinity Church',
    place: 'Bharatha, Thrissur, Kerala',
    address: 'Bharatha, Thrissur, Kerala',
    map: 'https://maps.app.goo.gl/5EeysGVtuEPy67bq9',
    qrCode: qrCode('Holy Trinity Church.svg'),
    mapQuery: 'Holy Trinity Church, Bharatha, Thrissur, Kerala',
  },
  reception: {
    venue: 'Eden Gardens',
    place: 'Pulakattukara, Thrissur, Kerala',
    address: 'Pulakattukara, Thrissur, Kerala',
    map: 'https://maps.app.goo.gl/NVTbdScYaD1yU3Eu7',
    qrCode: qrCode('Eden gardens.svg'),
    mapQuery: 'Eden Gardens, Pulakattukara, Thrissur, Kerala',
  },
  verse: 'He has made everything beautiful in its time.',
  verseRef: 'Ecclesiastes 3:11',
  brideParents: 'Mr. Augusthy T. A. and Mrs. Aniamma Augusthy',
  brideAddress: 'Edakkalayil (H), Ramapuram, Kottayam',
  groomParents: 'Mr. Thomas C. R. and Mrs. Lissy Thomas',
  groomAddress: 'Cheeramban (H), Chembamkandam, Thrissur',
  shareMessage: 'Join us for the wedding of Lins & Marymol on 29 December 2026, and the betrothal of Lins & Marymol on 26 December 2026.',
};
