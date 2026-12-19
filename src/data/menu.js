// Dishes from the original site. Prices are demo prices, set near what Casablanca sushi
// restaurants listed on Glovo in December 2026 (about 35–50 DH for 4 California pieces, 35–45 DH for
// 2 nigiri, 50–60 DH for 4 salmon sashimi, 85–90 DH for a salmon chirashi).
export const dishes = [
  { id: 'california', name: 'California Roll', category: 'rolls', price: 75, pieces: 8, image: '/images/california-roll.webp' },
  { id: 'spicyTuna', name: 'Spicy Tuna Roll', category: 'rolls', price: 85, pieces: 8, image: '/images/spicy-tuna-roll.webp' },
  { id: 'rainbow', name: 'Rainbow Roll', category: 'rolls', price: 95, pieces: 8, image: '/images/rainbow-roll.webp' },
  { id: 'nigiri', name: 'Nigiri Combo', category: 'nigiri', price: 120, pieces: 8, image: '/images/nigiri-combo.webp' },
  { id: 'sashimi', name: 'Sashimi Platter', category: 'nigiri', price: 165, pieces: 12, image: '/images/sashimi-platter.webp' },
  { id: 'chirashi', name: 'Chirashi Bowl', category: 'nigiri', price: 95, image: '/images/chirashi-bowl.webp' },
];

export const categories = ['all', 'rolls', 'nigiri'];
