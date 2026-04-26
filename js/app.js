// ══════════════════════════════════════════════════════
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
function updateClock() {
  let n = new Date();
  document.getElementById("dtTime").textContent = [
    n.getHours(),
    n.getMinutes(),
    n.getSeconds(),
  ]
    .map(function (x) {
      return String(x).padStart(2, "0");
    })
    .join(":");
  document.getElementById("dtDate").textContent =
    DAYS[n.getDay()] +
    ", " +
    MONTHS[n.getMonth()] +
    " " +
    n.getDate() +
    ", " +
    n.getFullYear();
  document.getElementById("dtTz").textContent =
    Intl.DateTimeFormat().resolvedOptions().timeZone || "Local Time";
}
setInterval(updateClock, 1000);
updateClock();

// ══════════════════════════════════════════════════════
function addDays(d, n) {
  let x = new Date(d);
  x.setDate(x.getDate() + n);
  return x.toISOString().split("T")[0];
}
let t0 = todayStr();
promos = [
  {
    id: 1,
    name: "Maria's Boutique",
    promo: "Summer Clearance",
    start: t0,
    end: addDays(t0, 10),
    discount: "50% OFF",
    items: "Dresses, Tops, Accessories",
    location: "Makati, Metro Manila, PH",
    link: "",
    desc: "Ground floor, Greenbelt 3, near Starbucks",
    tier: 2,
    ownsProduct: true,
    banned: false,
    nob: "apparels",
    wallet: null,
  },
  {
    id: 2,
    name: "Tech World PH",
    promo: "Gadget Blowout",
    start: t0,
    end: addDays(t0, 5),
    discount: "₱2,000 OFF",
    items: "Laptops, Tablets, Phones",
    location: "SM MoA, Pasay City, PH",
    link: "https://example.com",
    desc: "2nd floor East wing",
    tier: 2,
    ownsProduct: false,
    banned: false,
    nob: "gadgets",
    wallet: null,
  },
  {
    id: 3,
    name: "FreshMart Grocery",
    promo: "Weekend BOGO",
    start: t0,
    end: addDays(t0, 2),
    discount: "Buy 1 Get 1",
    items: "Canned Goods, Beverages",
    location: "Las Piñas City, PH",
    link: "",
    desc: "All branches. This weekend only.",
    tier: 1,
    ownsProduct: true,
    banned: false,
    nob: "food",
    wallet: null,
  },
];

// ══════════════════════════════════════════════════════
renderSidePanels();
buildBanner();
buildTicker();
renderAll();
updateNavWalletUI();
updateBuyButtons();
updateMembershipBar();
setInterval(function () {
  renderAll();
  buildTicker();
  buildBanner();
}, 60000);
