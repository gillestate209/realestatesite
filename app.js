const FORMSPREE_ENDPOINT = "https://formspree.io/f/xpprzepw";
const RENTCAST_API_KEY = "9da6eed5e6b14b91bdc54d045ec77c33";
const MARKET_FEED_URL = "./market-data.json";
const REVIEWS_FEED_URL = "./reviews-data.json";

const DEFAULT_MARKET_CITIES = [
  {
    city: "Tracy",
    county: "San Joaquin County",
    medianPrice: "$663,500",
    avgDom: "39 Days",
    pricePerSqft: "$385",
    listToSale: "99.5%",
    yoyChange: "-3.9%",
    yoyBadge: "-3.9% YoY"
  },
  {
    city: "Manteca",
    county: "San Joaquin County",
    medianPrice: "$594,500",
    avgDom: "45 Days",
    pricePerSqft: "$301",
    listToSale: "99.1%",
    yoyChange: "+2.5%",
    yoyBadge: "+2.5% YoY"
  },
  {
    city: "Lathrop",
    county: "San Joaquin County",
    medianPrice: "$679,500",
    avgDom: "66 Days",
    pricePerSqft: "$259",
    listToSale: "97.7%",
    yoyChange: "-5.2%",
    yoyBadge: "-5.2% YoY"
  },
  {
    city: "Ripon",
    county: "San Joaquin County",
    medianPrice: "$714,500",
    avgDom: "35 Days",
    pricePerSqft: "$356",
    listToSale: "99.3%",
    yoyChange: "+7.4%",
    yoyBadge: "+7.4% YoY"
  },
  {
    city: "Modesto",
    county: "Stanislaus County",
    medianPrice: "$464,700",
    avgDom: "26 Days",
    pricePerSqft: "$293",
    listToSale: "99.2%",
    yoyChange: "+3.6%",
    yoyBadge: "+3.6% YoY"
  }
];

const DEFAULT_TESTIMONIALS = [
  {
    author: "Michael & Reena R.",
    location: "Sellers in Tracy, CA",
    initials: "MR",
    rating: 5,
    statusLabel: "Verified Sale",
    highlightTag: "Sold $25k Over Asking in Tracy",
    tagStyle: "emerald",
    quote: "The Gill Team guided us through every step of selling our home in Tracy. Their staging advice and targeted digital marketing brought multiple offers in just 4 days. We closed $25,000 over asking!"
  },
  {
    author: "Davinder S.",
    location: "Buyer in Manteca, CA",
    initials: "DS",
    rating: 5,
    statusLabel: "Verified Buyer",
    highlightTag: "Bought Off-Market in Manteca",
    tagStyle: "blue",
    quote: "We were getting outbid on public listings for months. The Gill Team connected us to an off-market opportunity in Manteca that fit our exact budget. Smooth transaction with zero bidding stress!"
  },
  {
    author: "Karan & Priya P.",
    location: "Buyers in Lathrop, CA",
    initials: "KP",
    rating: 5,
    statusLabel: "Relocation",
    highlightTag: "Bay Area to Lathrop Move",
    tagStyle: "amber",
    quote: "Relocating from the Bay Area to Lathrop was seamless thanks to The Gill Team. Their insights on master-planned communities and school districts made our decision effortless."
  }
];

let activeMarketCityFilter = "all";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getInitials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getTagClasses(styleName) {
  switch (String(styleName || "").toLowerCase()) {
    case "blue":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "amber":
      return "bg-amber-50 text-amber-700 border-amber-200";
    default:
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
}

async function loadReviewsData() {
  if (!REVIEWS_FEED_URL) {
    return DEFAULT_TESTIMONIALS;
  }

  try {
    const response = await fetch(REVIEWS_FEED_URL, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Reviews feed returned status ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error("Reviews feed did not return a non-empty array");
    }

    return data;
  } catch (err) {
    console.warn("Using default testimonials fallback:", err);
    return DEFAULT_TESTIMONIALS;
  }
}

function renderTestimonials(reviews) {
  const container = document.getElementById("testimonials-container");
  if (!container) return;

  container.innerHTML = reviews
    .map((review) => {
      const author = review.author || "Verified Client";
      const location = review.location || "Central Valley, CA";
      const initials = review.initials || getInitials(author);
      const rating = Math.max(1, Math.min(5, Number(review.rating) || 5));
      const statusLabel = review.verifiedLabel || "Zillow Review";
      const highlightTag = review.highlightBadge || "5-Star Client Experience";
      const tagClasses = getTagClasses(review.tagStyle);
      const quote = review.quote || "";

      const starsHtml = Array.from({ length: rating }, () => '<i class="fa-solid fa-star"></i>').join("");

      return `
        <div class="bg-white p-8 rounded-3xl shadow-sm hover:shadow-lg transition-all duration-300 border border-slate-200/80 flex flex-col justify-between">
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <div class="flex text-gold-500 text-sm space-x-1">
                ${starsHtml}
              </div>
              <span class="text-[10px] uppercase tracking-wider font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">${escapeHtml(statusLabel)}</span>
            </div>
            <span class="inline-block px-3 py-1 rounded-full text-xs font-bold border ${tagClasses}">
              ${escapeHtml(highlightTag)}
            </span>
            <p class="text-slate-600 text-sm italic leading-relaxed">
              "${escapeHtml(quote)}"
            </p>
          </div>
          <div class="pt-6 mt-6 border-t border-slate-100 flex items-center space-x-3">
            <div class="w-10 h-10 rounded-full bg-navy-950 text-gold-400 font-bold flex items-center justify-center text-sm">${escapeHtml(initials)}</div>
            <div>
              <h4 class="font-bold text-navy-900 text-sm">${escapeHtml(author)}</h4>
              <p class="text-xs text-slate-400">${escapeHtml(location)}</p>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

async function initTestimonials() {
  const reviews = await loadReviewsData();
  renderTestimonials(reviews);
}

async function loadMarketData() {
  if (!MARKET_FEED_URL) {
    return DEFAULT_MARKET_CITIES;
  }

  try {
    const response = await fetch(MARKET_FEED_URL, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Market feed returned status ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error("Market feed did not return a non-empty array");
    }

    return data;
  } catch (err) {
    console.warn("Using default market cities fallback:", err);
    return DEFAULT_MARKET_CITIES;
  }
}

function renderMarketCards(cities) {
  const container = document.getElementById("market-cards-container");
  if (!container) return;

  container.innerHTML = cities
    .map((item) => {
      const city = item.city || "";
      const county = item.county || "";
      const medianPrice = item.medianPrice || "N/A";
      const avgDom = item.avgDom || "N/A";
      const pricePerSqft = item.pricePerSqft || "N/A";
      const listToSale = item.listToSale || "N/A";
      const yoyChange = item.yoyChange || item.yoyBadge || "N/A";
      const yoyBadge = item.yoyBadge || `${yoyChange} YoY`;
      const isNegative = String(yoyChange).trim().startsWith("-");

      const badgeClasses = isNegative
        ? "bg-amber-100 text-amber-800"
        : "bg-emerald-100 text-emerald-800";
      const trendIcon = isNegative
        ? "fa-arrow-trend-down"
        : "fa-arrow-trend-up";

      return `
        <div class="market-card bg-slate-50 rounded-2xl p-6 border border-slate-200/80 hover:border-gold-500/50 hover:shadow-xl transition-all duration-300 group" data-city="${escapeHtml(city)}">
          <div class="flex items-center justify-between pb-4 border-b border-slate-200">
            <div>
              <h3 class="font-serif text-xl font-bold text-navy-900">${escapeHtml(city)}</h3>
              <p class="text-xs text-slate-500">${escapeHtml(county)}</p>
            </div>
            <span class="px-2.5 py-1 ${badgeClasses} font-semibold text-xs rounded-full flex items-center space-x-1">
              <i class="fa-solid ${trendIcon} text-[10px]"></i>
              <span>${escapeHtml(yoyBadge)}</span>
            </span>
          </div>

          <div class="grid grid-cols-2 gap-3 pt-4">
            <div class="bg-white p-3 rounded-xl border border-slate-100">
              <span class="text-[10px] text-slate-400 font-bold uppercase block">Median Price</span>
              <span class="font-bold text-navy-900 text-base">${escapeHtml(medianPrice)}</span>
            </div>
            <div class="bg-white p-3 rounded-xl border border-slate-100">
              <span class="text-[10px] text-slate-400 font-bold uppercase block">Avg DOM</span>
              <span class="font-bold text-slate-700 text-base">${escapeHtml(avgDom)}</span>
            </div>
            <div class="bg-white p-3 rounded-xl border border-slate-100">
              <span class="text-[10px] text-slate-400 font-bold uppercase block">Price / SqFt</span>
              <span class="font-bold text-slate-700 text-base">${escapeHtml(pricePerSqft)}</span>
            </div>
            <div class="bg-white p-3 rounded-xl border border-slate-100">
              <span class="text-[10px] text-slate-400 font-bold uppercase block">List-to-Sale</span>
              <span class="font-bold text-slate-700 text-base">${escapeHtml(listToSale)}</span>
            </div>
          </div>

          <button onclick="openCityInsight('${escapeHtml(city)}', '${escapeHtml(medianPrice)}', '${escapeHtml(avgDom)}', '${escapeHtml(pricePerSqft)}', '${escapeHtml(yoyChange)}')" class="w-full mt-6 py-2.5 px-4 bg-white border border-slate-300 rounded-xl text-xs font-bold text-navy-900 group-hover:bg-navy-950 group-hover:text-white group-hover:border-navy-950 transition-all">
            View Full ${escapeHtml(city)} Report
          </button>
        </div>
      `;
    })
    .join("");

  filterMarketCards(activeMarketCityFilter);
}

async function initMarketHub() {
  const cities = await loadMarketData();
  renderMarketCards(cities);
}

// Mobile Menu Toggle
const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const mobileMenu = document.getElementById("mobile-menu");
const menuIcon = document.getElementById("menu-icon");

if (mobileMenuBtn && mobileMenu && menuIcon) {
  mobileMenuBtn.addEventListener("click", () => {
    mobileMenu.classList.toggle("hidden");
    menuIcon.classList.toggle("fa-bars");
    menuIcon.classList.toggle("fa-xmark");
  });

  document.querySelectorAll(".mobile-nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.add("hidden");
      menuIcon.classList.add("fa-bars");
      menuIcon.classList.remove("fa-xmark");
    });
  });
}

// Dual-Tab Switching Logic
function switchTab(tabName) {
  const valBtn = document.getElementById("tab-valuation-btn");
  const offBtn = document.getElementById("tab-offmarket-btn");
  const valContent = document.getElementById("tab-valuation-content");
  const offContent = document.getElementById("tab-offmarket-content");

  if (!valBtn || !offBtn || !valContent || !offContent) return;

  if (tabName === "valuation") {
    valBtn.className = "py-3.5 px-4 text-xs sm:text-sm font-bold rounded-2xl transition-all duration-200 text-navy-900 bg-white shadow-sm flex items-center justify-center space-x-2";
    offBtn.className = "py-3.5 px-4 text-xs sm:text-sm font-bold rounded-2xl transition-all duration-200 text-slate-600 hover:text-navy-900 flex items-center justify-center space-x-2";
    valBtn.querySelector("i").className = "fa-solid fa-chart-line text-gold-600";
    offBtn.querySelector("i").className = "fa-solid fa-key text-slate-400";
    valContent.classList.remove("hidden");
    offContent.classList.add("hidden");
  } else {
    offBtn.className = "py-3.5 px-4 text-xs sm:text-sm font-bold rounded-2xl transition-all duration-200 text-navy-900 bg-white shadow-sm flex items-center justify-center space-x-2";
    valBtn.className = "py-3.5 px-4 text-xs sm:text-sm font-bold rounded-2xl transition-all duration-200 text-slate-600 hover:text-navy-900 flex items-center justify-center space-x-2";
    offBtn.querySelector("i").className = "fa-solid fa-key text-gold-600";
    valBtn.querySelector("i").className = "fa-solid fa-chart-line text-slate-400";
    offContent.classList.remove("hidden");
    valContent.classList.add("hidden");
  }
}

// Market Card Filtering
function filterMarketCards(city) {
  activeMarketCityFilter = city;
  const buttons = document.querySelectorAll(".market-filter-btn");
  const cards = document.querySelectorAll(".market-card");

  buttons.forEach((btn) => {
    const isMatch = btn.getAttribute("data-city") === city;
    btn.className = isMatch
      ? "market-filter-btn px-4 py-2 text-xs font-bold rounded-xl transition-all bg-navy-950 text-white shadow-sm"
      : "market-filter-btn px-4 py-2 text-xs font-bold rounded-xl transition-all bg-slate-100 text-slate-600 hover:bg-slate-200";
  });

  cards.forEach((card) => {
    const cardCity = card.getAttribute("data-city");
    if (city === "all" || cardCity === city) {
      card.classList.remove("hidden");
    } else {
      card.classList.add("hidden");
    }
  });
}

// Modal Controls
const modalBackdrop = document.getElementById("modal-backdrop");
const modalContent = document.getElementById("modal-content");

function openModal(html) {
  if (!modalBackdrop || !modalContent) return;
  modalContent.innerHTML = html;
  modalBackdrop.classList.remove("hidden");
}

function closeModal() {
  if (!modalBackdrop) return;
  modalBackdrop.classList.add("hidden");
}

if (modalBackdrop) {
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) {
      closeModal();
    }
  });
}

function openCityInsight(city, medianPrice, avgDom, pricePerSqft, yoyChange) {
  openModal(`
    <div class="w-14 h-14 rounded-2xl bg-gold-50 text-gold-600 flex items-center justify-center mx-auto text-2xl border border-gold-200">
      <i class="fa-solid fa-city"></i>
    </div>
    <h3 class="font-serif text-2xl font-bold text-navy-900">${escapeHtml(city)} Market Snapshot</h3>
    <p class="text-sm text-slate-600">Current Central Valley market metrics for ${escapeHtml(city)}.</p>
    <div class="grid grid-cols-2 gap-3 text-left pt-2">
      <div class="bg-slate-50 p-3 rounded-xl border border-slate-200">
        <span class="text-[10px] font-bold uppercase text-slate-400 block">Median Price</span>
        <span class="text-base font-bold text-navy-900">${escapeHtml(medianPrice)}</span>
      </div>
      <div class="bg-slate-50 p-3 rounded-xl border border-slate-200">
        <span class="text-[10px] font-bold uppercase text-slate-400 block">Avg Days on Market</span>
        <span class="text-base font-bold text-navy-900">${escapeHtml(avgDom)}</span>
      </div>
      <div class="bg-slate-50 p-3 rounded-xl border border-slate-200">
        <span class="text-[10px] font-bold uppercase text-slate-400 block">Price / SqFt</span>
        <span class="text-base font-bold text-navy-900">${escapeHtml(pricePerSqft)}</span>
      </div>
      <div class="bg-slate-50 p-3 rounded-xl border border-slate-200">
        <span class="text-[10px] font-bold uppercase text-slate-400 block">YoY Change</span>
        <span class="text-base font-bold text-navy-900">${escapeHtml(yoyChange)}</span>
      </div>
    </div>
  `);
}

function openEquityConsultationModal() {
  const homeVal = document.getElementById("calc-home-value")?.value || "650000";
  const downVal = document.getElementById("calc-down-payment")?.value || "130000";
  const rateVal = document.getElementById("calc-rate")?.value || "6.5";
  const extraVal = document.getElementById("calc-extra-slider")?.value || "300";

  openModal(`
    <div class="w-12 h-12 rounded-2xl bg-gold-50 text-gold-600 flex items-center justify-center mx-auto text-xl border border-gold-200">
      <i class="fa-solid fa-shield-halved"></i>
    </div>
    <h3 class="font-serif text-xl font-bold text-navy-900">Request Mortgage & Equity Review</h3>
    <p class="text-xs text-slate-500">Home Price: $${Number(homeVal).toLocaleString()} • Down: $${Number(downVal).toLocaleString()} • Rate: ${escapeHtml(rateVal)}% • Extra: $${Number(extraVal).toLocaleString()}/mo</p>
    <form id="equity-modal-form" onsubmit="handleEquityModalSubmit(event)" class="space-y-3 text-left pt-2">
      <input type="hidden" name="calcHomePrice" value="${escapeHtml(homeVal)}">
      <input type="hidden" name="calcDownPayment" value="${escapeHtml(downVal)}">
      <input type="hidden" name="calcRate" value="${escapeHtml(rateVal)}">
      <input type="hidden" name="calcExtraMonthly" value="${escapeHtml(extraVal)}">
      <input type="text" name="name" required placeholder="Full Name *" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm">
      <input type="email" name="email" required placeholder="Email Address *" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm">
      <input type="tel" name="phone" required placeholder="Phone Number *" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm">
      <button type="submit" class="w-full py-3 bg-gold-600 hover:bg-gold-700 text-white font-bold rounded-xl text-sm transition-colors">
        Request Consultation
      </button>
    </form>
  `);
}

// Formspree Submission Helper
async function postToFormspree(payload) {
  const response = await fetch(FORMSPREE_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error(`Formspree submission failed with status ${response.status}`);
  }

  return response.json();
}

// RentCast Valuation Helper
async function fetchRentCastEstimate(address) {
  if (!RENTCAST_API_KEY || RENTCAST_API_KEY === "YOUR_RENTCAST_API_KEY" || RENTCAST_API_KEY === "RENTCAST_API_KEY") {
    return null;
  }

  const url = `https://api.rentcast.io/v1/avm/value?address=${encodeURIComponent(address)}`;
  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Accept": "application/json",
      "X-Api-Key": RENTCAST_API_KEY
    }
  });

  if (!response.ok) {
    throw new Error(`RentCast request failed with status ${response.status}`);
  }

  return response.json();
}

function formatCurrency(num) {
  if (typeof num !== "number" || Number.isNaN(num)) return "N/A";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(num);
}

// Form Handlers
async function handleValuationSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const submitBtn = form.querySelector('button[type="submit"]');
  const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";

  const addressInput = document.getElementById("val-address");
  const selects = form.querySelectorAll("select");
  const textInputs = form.querySelectorAll('input[type="text"]');
  const emailInput = form.querySelector('input[type="email"]');
  const telInput = form.querySelector('input[type="tel"]');

  const address = addressInput ? addressInput.value.trim() : "";
  const bedrooms = selects[0] ? selects[0].value : "";
  const bathrooms = selects[1] ? selects[1].value : "";
  const fullName = textInputs.length > 1 ? textInputs[1].value.trim() : "";
  const email = emailInput ? emailInput.value.trim() : "";
  const phone = telInput ? telInput.value.trim() : "";

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>Calculating Estimate...</span><i class="fa-solid fa-spinner fa-spin text-sm"></i>';
  }

  let rentcastSummary = "Pending manual CMA from The Gill Team";
  let estimateHtml = `<p class="text-sm text-slate-600">We received your address details and <strong>The Gill Team</strong> is preparing a custom Comparative Market Analysis (CMA).</p>`;

  try {
    const avm = await fetchRentCastEstimate(address);
    if (avm && typeof avm.price === "number") {
      const lowStr = avm.priceRangeLow ? formatCurrency(avm.priceRangeLow) : "N/A";
      const highStr = avm.priceRangeHigh ? formatCurrency(avm.priceRangeHigh) : "N/A";
      const priceStr = formatCurrency(avm.price);
      rentcastSummary = `${priceStr} (Range: ${lowStr} – ${highStr})`;
      estimateHtml = `
        <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1 text-left">
          <p class="text-xs uppercase font-bold text-slate-400">Estimated Market Value</p>
          <p class="font-serif text-2xl font-bold text-navy-900">${escapeHtml(priceStr)}</p>
          <p class="text-xs text-slate-600">Estimated Range: <strong>${escapeHtml(lowStr)} – ${escapeHtml(highStr)}</strong></p>
        </div>
        <p class="text-xs text-slate-500">The Gill Team is also preparing a detailed local CMA for <strong>${escapeHtml(address)}</strong>.</p>
      `;
    }
  } catch (err) {
    console.warn("RentCast valuation lookup skipped/unavailable:", err);
  }

  try {
    await postToFormspree({
      formType: "Home Valuation",
      address,
      bedrooms,
      bathrooms,
      fullName,
      email,
      phone,
      automatedEstimate: rentcastSummary
    });

    form.reset();
    openModal(`
      <div class="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto text-2xl border border-emerald-200">
        <i class="fa-solid fa-check"></i>
      </div>
      <h3 class="font-serif text-2xl font-bold text-navy-900">Valuation Request Received</h3>
      ${estimateHtml}
    `);
  } catch (err) {
    console.error(err);
    openModal(`
      <div class="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto text-2xl border border-red-200">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>
      <h3 class="font-serif text-xl font-bold text-navy-900">Submission Error</h3>
      <p class="text-sm text-slate-600">Please try again or call The Gill Team directly at <a href="tel:2096313616" class="font-bold text-navy-900 underline">(209) 631-3616</a>.</p>
    `);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHtml;
    }
  }
}

async function handleOffMarketSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const submitBtn = form.querySelector('button[type="submit"]');
  const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";

  const selects = form.querySelectorAll("select");
  const targetCity = selects[0] ? selects[0].value : "";
  const budgetRange = selects[1] ? selects[1].value : "";
  const propertyType = selects[2] ? selects[2].value : "";
  const fullName = form.querySelector('input[type="text"]')?.value.trim() || "";
  const email = form.querySelector('input[type="email"]')?.value.trim() || "";
  const phone = form.querySelector('input[type="tel"]')?.value.trim() || "";

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>Submitting...</span><i class="fa-solid fa-spinner fa-spin text-sm"></i>';
  }

  try {
    await postToFormspree({
      formType: "Off-Market Buyer List",
      targetCity,
      budgetRange,
      propertyType,
      fullName,
      email,
      phone
    });

    form.reset();
    openModal(`
      <div class="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto text-2xl border border-emerald-200">
        <i class="fa-solid fa-bolt"></i>
      </div>
      <h3 class="font-serif text-2xl font-bold text-navy-900">You're on the VIP List</h3>
      <p class="text-sm text-slate-600">We will notify you when matching off-market properties open up in <strong>${escapeHtml(targetCity)}</strong> (${escapeHtml(budgetRange)}).</p>
    `);
  } catch (err) {
    console.error(err);
    openModal(`
      <div class="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto text-2xl border border-red-200">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>
      <h3 class="font-serif text-xl font-bold text-navy-900">Submission Error</h3>
      <p class="text-sm text-slate-600">Please try again or call <a href="tel:2096313616" class="font-bold text-navy-900 underline">(209) 631-3616</a>.</p>
    `);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHtml;
    }
  }
}

async function handleContactSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const submitBtn = form.querySelector('button[type="submit"]');
  const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";

  const fullName = form.querySelector('input[type="text"]')?.value.trim() || "";
  const phone = form.querySelector('input[type="tel"]')?.value.trim() || "";
  const email = form.querySelector('input[type="email"]')?.value.trim() || "";
  const message = form.querySelector("textarea")?.value.trim() || "";

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>Sending...</span><i class="fa-solid fa-spinner fa-spin text-sm"></i>';
  }

  try {
    await postToFormspree({
      formType: "Direct Contact",
      fullName,
      phone,
      email,
      message
    });

    form.reset();
    openModal(`
      <div class="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto text-2xl border border-emerald-200">
        <i class="fa-solid fa-paper-plane"></i>
      </div>
      <h3 class="font-serif text-2xl font-bold text-navy-900">Message Sent</h3>
      <p class="text-sm text-slate-600">Thank you for reaching out to <strong>The Gill Team</strong>. A specialist will contact you shortly.</p>
    `);
  } catch (err) {
    console.error(err);
    openModal(`
      <div class="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto text-2xl border border-red-200">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>
      <h3 class="font-serif text-xl font-bold text-navy-900">Submission Error</h3>
      <p class="text-sm text-slate-600">Please try again or call <a href="tel:2096313616" class="font-bold text-navy-900 underline">(209) 631-3616</a>.</p>
    `);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHtml;
    }
  }
}

async function handleEquityModalSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const submitBtn = form.querySelector('button[type="submit"]');
  const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";

  const formData = new FormData(form);
  const payload = {
    formType: "Mortgage & Equity Consultation",
    fullName: formData.get("name") || "",
    email: formData.get("email") || "",
    phone: formData.get("phone") || "",
    calcHomePrice: formData.get("calcHomePrice") || "",
    calcDownPayment: formData.get("calcDownPayment") || "",
    calcRate: formData.get("calcRate") || "",
    calcExtraMonthly: formData.get("calcExtraMonthly") || ""
  };

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";
  }

  try {
    await postToFormspree(payload);
    openModal(`
      <div class="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto text-2xl border border-emerald-200">
        <i class="fa-solid fa-check"></i>
      </div>
      <h3 class="font-serif text-2xl font-bold text-navy-900">Consultation Requested</h3>
      <p class="text-sm text-slate-600">We received your mortgage and equity review request and will follow up soon.</p>
    `);
  } catch (err) {
    console.error(err);
    openModal(`
      <div class="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto text-2xl border border-red-200">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>
      <h3 class="font-serif text-xl font-bold text-navy-900">Submission Error</h3>
      <p class="text-sm text-slate-600">Please try again or call <a href="tel:2096313616" class="font-bold text-navy-900 underline">(209) 631-3616</a>.</p>
    `);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHtml;
    }
  }
}

// Mortgage & Equity Savings Calculator
function syncExtraPayment(value) {
  const display = document.getElementById("calc-extra-display");
  if (display) {
    display.textContent = `$${Number(value).toLocaleString()}`;
  }
  calculateMortgageSavings();
}

function calculateMortgageSavings() {
  const homeValue = Math.max(0, Number(document.getElementById("calc-home-value")?.value) || 0);
  const downPayment = Math.max(0, Number(document.getElementById("calc-down-payment")?.value) || 0);
  const annualRate = Math.max(0, Number(document.getElementById("calc-rate")?.value) || 0);
  const termYears = Math.max(1, Number(document.getElementById("calc-term")?.value) || 30);
  const extraMonthly = Math.max(0, Number(document.getElementById("calc-extra-slider")?.value) || 0);

  const loanAmount = Math.max(0, homeValue - downPayment);
  const monthlyRate = annualRate / 100 / 12;
  const totalPayments = termYears * 12;

  let stdMonthly = 0;
  let stdTotalInterest = 0;
  let accMonths = 0;
  let accTotalInterest = 0;

  if (loanAmount > 0) {
    if (monthlyRate > 0) {
      stdMonthly = (loanAmount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -totalPayments));
      stdTotalInterest = stdMonthly * totalPayments - loanAmount;

      let balance = loanAmount;
      const acceleratedPayment = stdMonthly + extraMonthly;
      while (balance > 0 && accMonths < totalPayments * 2) {
        const interestForMonth = balance * monthlyRate;
        const principalPaid = acceleratedPayment - interestForMonth;
        if (principalPaid <= 0) {
          accMonths = totalPayments;
          accTotalInterest = stdTotalInterest;
          break;
        }
        if (principalPaid >= balance) {
          accTotalInterest += interestForMonth;
          balance = 0;
          accMonths += 1;
        } else {
          accTotalInterest += interestForMonth;
          balance -= principalPaid;
          accMonths += 1;
        }
      }
    } else {
      stdMonthly = loanAmount / totalPayments;
      stdTotalInterest = 0;
      const acceleratedPayment = stdMonthly + extraMonthly;
      accMonths = acceleratedPayment > 0 ? Math.ceil(loanAmount / acceleratedPayment) : totalPayments;
      accTotalInterest = 0;
    }
  }

  const interestSaved = Math.max(0, Math.round(stdTotalInterest - accTotalInterest));
  const monthsSaved = Math.max(0, totalPayments - accMonths);
  const yearsSavedPart = Math.floor(monthsSaved / 12);
  const monthsSavedPart = monthsSaved % 12;
  const accMonthly = stdMonthly + extraMonthly;
  const accYearsDecimal = (accMonths / 12).toFixed(1);
  const barWidthPercent = totalPayments > 0 ? Math.max(8, Math.min(100, Math.round((accMonths / totalPayments) * 100))) : 100;

  const savedDisplay = document.getElementById("calc-interest-saved-display");
  const yearsSavedDisplay = document.getElementById("calc-years-saved-display");
  const stdMonthlyDisplay = document.getElementById("calc-std-monthly");
  const accMonthlyDisplay = document.getElementById("calc-acc-monthly");
  const stdTermLabel = document.getElementById("calc-std-term-label");
  const accTermLabel = document.getElementById("calc-acc-term-label");
  const accBar = document.getElementById("calc-acc-bar");

  if (savedDisplay) savedDisplay.textContent = formatCurrency(interestSaved);
  if (yearsSavedDisplay) {
    yearsSavedDisplay.textContent = `${yearsSavedPart} ${yearsSavedPart === 1 ? "Year" : "Years"} & ${monthsSavedPart} ${monthsSavedPart === 1 ? "Month" : "Months"}`;
  }
  if (stdMonthlyDisplay) stdMonthlyDisplay.textContent = formatCurrency(Math.round(stdMonthly));
  if (accMonthlyDisplay) accMonthlyDisplay.textContent = formatCurrency(Math.round(accMonthly));
  if (stdTermLabel) stdTermLabel.textContent = `${termYears.toFixed(1)} Years`;
  if (accTermLabel) accTermLabel.textContent = `${accYearsDecimal} Years`;
  if (accBar) accBar.style.width = `${barWidthPercent}%`;
}

document.addEventListener("DOMContentLoaded", () => {
  initMarketHub();
  initTestimonials();
  calculateMortgageSavings();
});

// Unified Tab Switcher matching index.html
window.switchLeadTab = function (tab) {
  const valForm = document.getElementById("valuation-form");
  const buyerForm = document.getElementById("buyer-form");
  const valBtn = document.getElementById("tab-valuation-btn");
  const buyerBtn = document.getElementById("tab-buyer-btn");
  if (!valForm || !buyerForm || !valBtn || !buyerBtn) return;

  if (tab === "buyer") {
    valForm.classList.add("hidden");
    buyerForm.classList.remove("hidden");
    buyerBtn.className = "py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold bg-brand-red text-white shadow transition-all flex items-center justify-center space-x-2";
    valBtn.className = "py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-all flex items-center justify-center space-x-2";
  } else {
    buyerForm.classList.add("hidden");
    valForm.classList.remove("hidden");
    valBtn.className = "py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold bg-brand-red text-white shadow transition-all flex items-center justify-center space-x-2";
    buyerBtn.className = "py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-all flex items-center justify-center space-x-2";
  }
};

// Lead Modal Helper matching index.html (#lead-modal)
function showLeadModal(title, message, estimatePrice, estimateRange) {
  const modal = document.getElementById("lead-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalMessage = document.getElementById("modal-message");
  const resultBox = document.getElementById("modal-valuation-result");
  const priceEl = document.getElementById("modal-estimate-price");
  const rangeEl = document.getElementById("modal-estimate-range");

  if (!modal) return;
  if (modalTitle) modalTitle.textContent = title || "Request Received";
  if (modalMessage) modalMessage.textContent = message || "Thank you for contacting The Gill Team. We will follow up shortly.";

  if (resultBox && priceEl && rangeEl) {
    if (estimatePrice) {
      priceEl.textContent = estimatePrice;
      rangeEl.textContent = estimateRange ? `Estimated Range: ${estimateRange}` : "";
      resultBox.classList.remove("hidden");
    } else {
      resultBox.classList.add("hidden");
    }
  }

  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function hideLeadModal() {
  const modal = document.getElementById("lead-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

// Bind #valuation-form and #buyer-form submit events & modal close button
document.addEventListener("DOMContentLoaded", () => {
  const closeBtn = document.getElementById("close-modal-btn");
  const leadModal = document.getElementById("lead-modal");
  if (closeBtn) {
    closeBtn.addEventListener("click", hideLeadModal);
  }
  if (leadModal) {
    leadModal.addEventListener("click", (e) => {
      if (e.target === leadModal) hideLeadModal();
    });
  }

  // Valuation Form (#valuation-form)
  const valuationForm = document.getElementById("valuation-form");
  if (valuationForm) {
    valuationForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const submitBtn = valuationForm.querySelector('button[type="submit"]');
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";

      const address = document.getElementById("val-address")?.value.trim() || "";
      const fullName = document.getElementById("val-name")?.value.trim() || "";
      const phone = document.getElementById("val-phone")?.value.trim() || "";
      const email = document.getElementById("val-email")?.value.trim() || "";

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Submitting...</span><i class="fa-solid fa-spinner fa-spin text-sm"></i>';
      }

      let rentcastSummary = "Pending manual CMA from The Gill Team";
      let priceStr = null;
      let rangeStr = null;

      try {
        const avm = await fetchRentCastEstimate(address);
        if (avm && typeof avm.price === "number") {
          priceStr = formatCurrency(avm.price);
          const lowStr = avm.priceRangeLow ? formatCurrency(avm.priceRangeLow) : "N/A";
          const highStr = avm.priceRangeHigh ? formatCurrency(avm.priceRangeHigh) : "N/A";
          rangeStr = `${lowStr} – ${highStr}`;
          rentcastSummary = `${priceStr} (Range: ${rangeStr})`;
        }
      } catch (err) {
        console.warn("RentCast valuation lookup skipped/unavailable:", err);
      }

      try {
        await postToFormspree({
          formType: "Home Valuation",
          address,
          name: fullName,
          phone,
          email,
          automatedEstimate: rentcastSummary
        });

        valuationForm.reset();
        showLeadModal(
          "Valuation Request Received",
          "Thank you! The Gill Team received your property details and is preparing your custom Central Valley pricing & equity analysis.",
          priceStr,
          rangeStr
        );
      } catch (err) {
        console.error(err);
        showLeadModal(
          "Submission Error",
          "We could not submit your request right now. Please try again or call The Gill Team directly at (209) 631-3616."
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
      }
    });
  }

  // Off-Market Buyer Form (#buyer-form)
  const buyerForm = document.getElementById("buyer-form");
  if (buyerForm) {
    buyerForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const submitBtn = buyerForm.querySelector('button[type="submit"]');
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";

      const city = document.getElementById("buyer-city")?.value || "";
      const budget = document.getElementById("buyer-budget")?.value.trim() || "";
      const fullName = document.getElementById("buyer-name")?.value.trim() || "";
      const phone = document.getElementById("buyer-phone")?.value.trim() || "";
      const email = document.getElementById("buyer-email")?.value.trim() || "";

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Submitting...</span><i class="fa-solid fa-spinner fa-spin text-sm"></i>';
      }

      try {
        await postToFormspree({
          formType: "Off-Market Buyer List",
          city,
          budget,
          name: fullName,
          phone,
          email
        });

        buyerForm.reset();
        showLeadModal(
          "You're on the VIP List",
          `Thank you! We will notify you when matching off-market properties open up in ${city}${budget ? " (" + budget + ")" : ""}.`
        );
      } catch (err) {
        console.error(err);
        showLeadModal(
          "Submission Error",
          "We could not submit your request right now. Please try again or call The Gill Team directly at (209) 631-3616."
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
      }
    });
  }
});
