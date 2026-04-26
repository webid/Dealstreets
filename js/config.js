// ══════════════════════════════════════════════════════
const NOB_LABELS = {
  retail: "🛒 Retail",
  food: "🍔 Food & Beverage",
  gadgets: "📱 Gadgets & Electronics",
  apparels: "👗 Apparels & Fashion",
  vouchers: "🎟️ Vouchers",
  accommodations: "🏨 Accommodations",
  real_estate: "🏠 Real Estate",
  automobiles: "🚗 Automobiles",
  car_parts: "🔧 Car Parts",
  kids: "👶 Kids",
  toys: "🧸 Toys & Games",
  nfts: "🪙 NFTs",
  artworks: "🎨 Artworks",
  home: "🏡 Home & Living",
  appliances: "🏷️ Appliances",
  games: "🎮 Games",
  spa: "💆 Spa & Wellness",
  garden: "🌿 Garden",
  miscellaneous: "📦 Miscellaneous",
};

// ══════════════════════════════════════════════════════
let promos = [];
let bannerImages = [];
let announcements = [
  {
    text: "Welcome to <strong>DealStreets</strong>! List your promos and reach thousands of deal hunters.",
    date: "Pinned",
  },
  {
    text: "🎉 Tier 2 members get ticker tape + banner image slots!",
    date: "Today",
  },
];
let instructions = [
  {
    title: "1. List Your Promo",
    text: "Fill in all deal details — name, dates, discount, items, location.",
  },
  {
    title: "2. Tier 1 — Basic",
    text: "Text listing appears in the main table. Expires on end date.",
  },
  {
    title: "3. Tier 2 — Featured",
    text: "Scrolls on ticker tape + banner image slot included.",
  },
  {
    title: "4. Auto-Expiry",
    text: "Expired promos are auto-removed. Keep your dates accurate!",
  },
  {
    title: "5. Sort & Search",
    text: "Sort by location, discount, end date, items, or your location.",
  },
  {
    title: "6. Nature of Business",
    text: "Select your business type when listing — helps visitors find you faster.",
  },
];
let bannedNames = [];
let currentTier = 1;
let ownerSelected = null;
let pendingBannerFile = null;
let currentSort = "default";
let currentSearch = "";
let currentNobFilter = "";
let userLat = null,
  userLon = null;
const ADMIN_USER = "Metapiziks";
let ADMIN_PASS = "tz29cFey5qSECYZwfvczPfj8NNTpKPgTvKVg";
let adminLoggedIn = false;
