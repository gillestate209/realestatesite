// ==========================================
// THE GILL TEAM - APPLICATION LOGIC & INTEGRATIONS
// Central Valley Real Estate (Manteca, Tracy, Ripon, Lathrop, Modesto)
// Formspree Endpoint: https://formspree.io/f/xpprzepw
// RentCast AVM API: https://api.rentcast.io/v1/avm/value
// ==========================================

const FORMSPREE_ENDPOINT = "https://formspree.io/f/xpprzepw";
const RENTCAST_API_KEY = "9da6eed5e6b14b91bdc54d045ec77c33"; // Replace with your RentCast API key
const MARKET_FEED_URL = "./market-data.json"; // Hosted JSON feed for dynamic Market Hub cards

// 2026 Central Valley fallback market data used when MARKET_FEED_URL is unavailable or invalid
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

let activeMarketCityFilter = "all";

// Escape dynamic strings before injecting into HTML templates or inline handlers
function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

// ------------------------------------------
// 1. Mobile Navigation & Smooth Scrolling
// ------------------------------------------
const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const mobileMenu = document.getElementById("mobile-menu");
const menuIcon = document.getElementById("menu-icon");
const mobileNavLinks = document.querySelectorAll(".mobile-nav-link");

function setMobileMenuState(isOpen) {
    if (!mobileMenu) return;
    if (isOpen) {
        mobileMenu.classList.remove("hidden");
        if (menuIcon) {
            menuIcon.classList.remove("fa-bars");
            menuIcon.classList.add("fa-xmark");
        }
    } else {
        mobileMenu.classList.add("hidden");
        if (menuIcon) {
            menuIcon.classList.remove("fa-xmark");
            menuIcon.classList.add("fa-bars");
        }
    }
}

if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", () => {
        const isHidden = mobileMenu ? mobileMenu.classList.contains("hidden") : true;
        setMobileMenuState(isHidden);
    });
}

mobileNavLinks.forEach((link) => {
    link.addEventListener("click", () => {
        setMobileMenuState(false);
    });
});

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
        const targetId = this.getAttribute("href");
        if (!targetId || targetId === "#") return;
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
            e.preventDefault();
            const headerOffset = 84;
            const elementPosition = targetEl.getBoundingClientRect().top + window.pageYOffset;
            const offsetPosition = Math.max(0, elementPosition - headerOffset);
            window.scrollTo({
                top: offsetPosition,
                behavior: "smooth"
            });
            setMobileMenuState(false);
        }
    });
});

// ------------------------------------------
// 2. Hero Dual-Tab Switcher Logic
// ------------------------------------------
function switchTab(tab) {
    const valuationBtn = document.getElementById("tab-valuation-btn");
    const offmarketBtn = document.getElementById("tab-offmarket-btn");
    const valuationContent = document.getElementById("tab-valuation-content");
    const offmarketContent = document.getElementById("tab-offmarket-content");

    if (!valuationBtn || !offmarketBtn || !valuationContent || !offmarketContent) return;

    if (tab === "valuation") {
        valuationBtn.className =
            "py-3.5 px-4 text-xs sm:text-sm font-bold rounded-2xl transition-all duration-200 text-navy-900 bg-white shadow-sm flex items-center justify-center space-x-2";
        offmarketBtn.className =
            "py-3.5 px-4 text-xs sm:text-sm font-bold rounded-2xl transition-all duration-200 text-slate-600 hover:text-navy-900 flex items-center justify-center space-x-2";

        valuationContent.classList.remove("hidden");
        offmarketContent.classList.add("hidden");
    } else {
        offmarketBtn.className =
            "py-3.5 px-4 text-xs sm:text-sm font-bold rounded-2xl transition-all duration-200 text-navy-900 bg-white shadow-sm flex items-center justify-center space-x-2";
        valuationBtn.className =
            "py-3.5 px-4 text-xs sm:text-sm font-bold rounded-2xl transition-all duration-200 text-slate-600 hover:text-navy-900 flex items-center justify-center space-x-2";

        offmarketContent.classList.remove("hidden");
        valuationContent.classList.add("hidden");
    }
}

// ------------------------------------------
// 3. Dynamic Market Hub Data Loader, Renderer & Filter
// ------------------------------------------
async function loadMarketData() {
    if (!MARKET_FEED_URL) {
        return [...DEFAULT_MARKET_CITIES];
    }

    try {
        const response = await fetch(MARKET_FEED_URL, { cache: "no-store" });
        if (!response.ok) {
            throw new Error(`Market feed request failed with status ${response.status}`);
        }

        const payload = await response.json();
        const rawList = Array.isArray(payload)
            ? payload
            : Array.isArray(payload?.cities)
                ? payload.cities
                : null;

        if (!rawList || rawList.length === 0) {
            throw new Error("Market feed did not return a non-empty array");
        }

        return rawList;
    } catch (err) {
        console.warn("Falling back to DEFAULT_MARKET_CITIES:", err);
        return [...DEFAULT_MARKET_CITIES];
    }
}

function renderMarketCards(cities) {
    const container = document.getElementById("market-cards-container");
    if (!container) return;

    const cityList = Array.isArray(cities) && cities.length > 0 ? cities : DEFAULT_MARKET_CITIES;

    container.innerHTML = cityList
        .map((item) => {
            const city = String(item?.city ?? "").trim();
            const county = String(item?.county ?? "Central Valley, CA").trim();
            const medianPrice = String(item?.medianPrice ?? "N/A").trim();
            const avgDom = String(item?.avgDom ?? "N/A").trim();
            const pricePerSqft = String(item?.pricePerSqft ?? "N/A").trim();
            const listToSale = String(item?.listToSale ?? "N/A").trim();
            const yoyChange = String(item?.yoyChange ?? item?.yoyBadge ?? "N/A").trim();
            const yoyBadge = String(item?.yoyBadge || `${yoyChange} YoY`).trim();
            const isNegative = yoyChange.startsWith("-");

            const badgeClasses = isNegative
                ? "bg-amber-100 text-amber-800"
                : "bg-emerald-100 text-emerald-800";
            const trendIcon = isNegative ? "fa-arrow-trend-down" : "fa-arrow-trend-up";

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

                    <button type="button" onclick="openCityInsight('${escapeHtml(city)}', '${escapeHtml(medianPrice)}', '${escapeHtml(avgDom)}', '${escapeHtml(pricePerSqft)}', '${escapeHtml(yoyChange)}')" class="w-full mt-6 py-2.5 px-4 bg-white border border-slate-300 rounded-xl text-xs font-bold text-navy-900 group-hover:bg-navy-950 group-hover:text-white group-hover:border-navy-950 transition-all">
                        View Full ${escapeHtml(city)} Report
                    </button>
                </div>
            `;
        })
        .join("");

    filterMarketCards(activeMarketCityFilter);
}

function filterMarketCards(city) {
    activeMarketCityFilter = city || "all";
    const cards = document.querySelectorAll(".market-card");
    const filterBtns = document.querySelectorAll(".market-filter-btn");

    filterBtns.forEach((btn) => {
        if (btn.getAttribute("data-city") === activeMarketCityFilter) {
            btn.className =
                "market-filter-btn px-4 py-2 text-xs font-bold rounded-xl transition-all bg-navy-950 text-white shadow-sm";
        } else {
            btn.className =
                "market-filter-btn px-4 py-2 text-xs font-bold rounded-xl transition-all bg-slate-100 text-slate-600 hover:bg-slate-200";
        }
    });

    cards.forEach((card) => {
        const cardCity = (card.getAttribute("data-city") || "").toLowerCase();
        if (activeMarketCityFilter === "all" || cardCity === activeMarketCityFilter.toLowerCase()) {
            card.classList.remove("hidden");
        } else {
            card.classList.add("hidden");
        }
    });
}

async function initMarketHub() {
    const cities = await loadMarketData();
    renderMarketCards(cities);
}

// ------------------------------------------
// 4. Modal Open / Close Controls
// ------------------------------------------
function openModal(htmlContent) {
    const backdrop = document.getElementById("modal-backdrop");
    const container = document.getElementById("modal-content");
    if (!backdrop || !container) return;
    container.innerHTML = htmlContent;
    backdrop.classList.remove("hidden");
}

function closeModal() {
    const backdrop = document.getElementById("modal-backdrop");
    if (!backdrop) return;
    backdrop.classList.add("hidden");
}

document.getElementById("modal-backdrop")?.addEventListener("click", (e) => {
    if (e.target && e.target.id === "modal-backdrop") {
        closeModal();
    }
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeModal();
    }
});

// ------------------------------------------
// 5. External API Services (Formspree & RentCast)
// ------------------------------------------
async function submitToFormspree(payload) {
    const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
        },
        body: JSON.stringify(payload)
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const message =
            data?.errors?.[0]?.message ||
            "Unable to submit your request right now. Please try again or call (209) 631-3616.";
        throw new Error(message);
    }
    return data;
}

async function fetchRentCastValuation(address, bedrooms, bathrooms) {
    if (!RENTCAST_API_KEY || RENTCAST_API_KEY === "YOUR_RENTCAST_API_KEY") {
        return null;
    }

    try {
        let apiUrl = `https://api.rentcast.io/v1/avm/value?address=${encodeURIComponent(address)}`;
        if (bedrooms) apiUrl += `&bedrooms=${encodeURIComponent(bedrooms)}`;
        if (bathrooms) apiUrl += `&bathrooms=${encodeURIComponent(bathrooms)}`;

        const response = await fetch(apiUrl, {
            method: "GET",
            headers: {
                "Accept": "application/json",
                "X-Api-Key": RENTCAST_API_KEY
            }
        });

        if (!response.ok) {
            console.warn(`RentCast API returned status ${response.status}`);
            return null;
        }

        return await response.json();
    } catch (err) {
        console.error("RentCast valuation API error:", err);
        return null;
    }
}

function setSubmitButtonLoading(formElement, isLoading, loadingText = "Submitting...") {
    if (!formElement) return;
    const btn = formElement.querySelector('button[type="submit"]');
    if (!btn) return;

    if (isLoading) {
        btn.dataset.originalHtml = btn.innerHTML;
        btn.disabled = true;
        btn.classList.add("opacity-75", "cursor-not-allowed");
        btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin mr-2"></i><span>${escapeHtml(loadingText)}</span>`;
    } else {
        if (btn.dataset.originalHtml) {
            btn.innerHTML = btn.dataset.originalHtml;
        }
        btn.disabled = false;
        btn.classList.remove("opacity-75", "cursor-not-allowed");
    }
}

function showSubmissionErrorModal(errorMessage) {
    const modalHtml = `
        <div class="w-14 h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto text-2xl mb-2">
            <i class="fa-solid fa-triangle-exclamation"></i>
        </div>
        <h3 class="font-serif text-2xl font-bold text-navy-900">Submission Error</h3>
        <p class="text-xs text-slate-600 leading-relaxed my-3">${escapeHtml(errorMessage)}</p>
    `;
    openModal(modalHtml);
}

// ------------------------------------------
// 6. Tab A: Home Valuation Form Handler
// ------------------------------------------
async function handleValuationSubmit(event) {
    event.preventDefault();
    const form = event.target;

    const addressInput = document.getElementById("val-address") || form.querySelector('input[type="text"]');
    const selects = form.querySelectorAll("select");
    const textInputs = form.querySelectorAll('input[type="text"]');
    const emailInput = form.querySelector('input[type="email"]');
    const phoneInput = form.querySelector('input[type="tel"]');

    const address = addressInput?.value?.trim() || "";
    const bedrooms = selects[0]?.value || "";
    const bathrooms = selects[1]?.value || "";
    const fullName = textInputs.length > 1 ? textInputs[textInputs.length - 1]?.value?.trim() || "" : "";
    const email = emailInput?.value?.trim() || "";
    const phone = phoneInput?.value?.trim() || "";

    setSubmitButtonLoading(form, true, "Calculating Valuation...");

    const liveEstimate = await fetchRentCastValuation(address, bedrooms, bathrooms);

    let estDisplay = "";
    let lowDisplay = "";
    let highDisplay = "";
    let valuationSource = "Manual Broker CMA Pending";

    if (liveEstimate && liveEstimate.price) {
        const price = Math.round(liveEstimate.price);
        const low = Math.round(liveEstimate.priceRangeLow || price * 0.95);
        const high = Math.round(liveEstimate.priceRangeHigh || price * 1.05);

        estDisplay = `$${price.toLocaleString()}`;
        lowDisplay = `$${low.toLocaleString()}`;
        highDisplay = `$${high.toLocaleString()}`;
        valuationSource = "RentCast Automated Valuation Model";
    }

    const payload = {
        _subject: `New Home Valuation Lead: ${address || "Central Valley"}`,
        form_type: "What's My Home Worth? (Home Valuation)",
        property_address: address,
        bedrooms,
        bathrooms,
        full_name: fullName,
        email,
        phone,
        rentcast_estimated_value: estDisplay || "API key pending / Manual valuation required",
        rentcast_value_range: lowDisplay && highDisplay ? `${lowDisplay} - ${highDisplay}` : "N/A",
        valuation_source: valuationSource
    };

    try {
        await submitToFormspree(payload);

        const valuationCardHtml = estDisplay
            ? `
                <div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl my-3">
                    <span class="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Estimated Market Value (RentCast AVM)</span>
                    <span class="text-3xl font-serif font-bold text-gold-600 block my-1">${escapeHtml(estDisplay)}</span>
                    <span class="text-xs text-slate-500">Valuation Range: <strong>${escapeHtml(lowDisplay)} - ${escapeHtml(highDisplay)}</strong></span>
                </div>
            `
            : `
                <div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl my-3">
                    <span class="text-xs font-bold text-navy-900 block mb-1">Custom Broker CMA Analysis Initiated</span>
                    <p class="text-xs text-slate-500">We are preparing a custom neighborhood sold report for <strong>${escapeHtml(address)}</strong>.</p>
                </div>
            `;

        const modalHtml = `
            <div class="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl mb-2">
                <i class="fa-solid fa-calculator"></i>
            </div>
            <h3 class="font-serif text-2xl font-bold text-navy-900">Valuation Request Received!</h3>
            <p class="text-xs text-slate-500">Property report generated for <strong>${escapeHtml(address || "your property")}</strong>:</p>
            ${valuationCardHtml}
            <p class="text-xs text-slate-600 leading-relaxed">
                A full licensed Comparative Market Analysis (CMA) report with active and recent neighborhood sales will be delivered to <strong>${escapeHtml(email)}</strong> by The Gill Team.
            </p>
        `;

        openModal(modalHtml);
        form.reset();
    } catch (err) {
        showSubmissionErrorModal(err.message);
    } finally {
        setSubmitButtonLoading(form, false);
    }
}

// ------------------------------------------
// 7. Tab B: Off-Market Buyer List Form Handler
// ------------------------------------------
async function handleOffMarketSubmit(event) {
    event.preventDefault();
    const form = event.target;

    const selects = form.querySelectorAll("select");
    const nameInput = form.querySelector('input[type="text"]');
    const emailInput = form.querySelector('input[type="email"]');
    const phoneInput = form.querySelector('input[type="tel"]');

    const targetCity = selects[0]?.value || "";
    const budgetRange = selects[1]?.value || "";
    const propertyType = selects[2]?.value || "";
    const fullName = nameInput?.value?.trim() || "";
    const email = emailInput?.value?.trim() || "";
    const phone = phoneInput?.value?.trim() || "";

    const payload = {
        _subject: `New Off-Market Buyer Lead: ${targetCity} (${budgetRange})`,
        form_type: "Join Off-Market Buyer List",
        target_city: targetCity,
        budget_range: budgetRange,
        property_type: propertyType,
        full_name: fullName,
        email,
        phone
    };

    setSubmitButtonLoading(form, true, "Joining VIP List...");

    try {
        await submitToFormspree(payload);

        const modalHtml = `
            <div class="w-14 h-14 bg-gold-100 text-gold-600 rounded-full flex items-center justify-center mx-auto text-2xl mb-2">
                <i class="fa-solid fa-crown"></i>
            </div>
            <h3 class="font-serif text-2xl font-bold text-navy-900">VIP Off-Market Access Granted!</h3>
            <p class="text-xs text-slate-500">Welcome to The Gill Team Exclusive Buyer Circle.</p>
            <div class="p-4 bg-navy-950 text-white rounded-2xl my-3 text-left space-y-2">
                <div class="flex items-center space-x-2 text-gold-400 text-xs font-bold">
                    <i class="fa-solid fa-check-circle"></i>
                    <span>Priority Alerts Activated (${escapeHtml(targetCity)})</span>
                </div>
                <p class="text-xs text-slate-300">We have registered your criteria (${escapeHtml(budgetRange)}) and will notify you of matching off-market opportunities.</p>
            </div>
        `;
        openModal(modalHtml);
        form.reset();
    } catch (err) {
        showSubmissionErrorModal(err.message);
    } finally {
        setSubmitButtonLoading(form, false);
    }
}

// ------------------------------------------
// 8. Direct Contact Form Handler
// ------------------------------------------
async function handleContactSubmit(event) {
    event.preventDefault();
    const form = event.target;

    const nameInput = form.querySelector('input[type="text"]');
    const phoneInput = form.querySelector('input[type="tel"]');
    const emailInput = form.querySelector('input[type="email"]');
    const messageInput = form.querySelector("textarea");

    const fullName = nameInput?.value?.trim() || "";
    const phone = phoneInput?.value?.trim() || "";
    const email = emailInput?.value?.trim() || "";
    const message = messageInput?.value?.trim() || "";

    const payload = {
        _subject: `New Direct Inquiry from ${fullName || "Website Visitor"}`,
        form_type: "Direct Contact Inquiry",
        full_name: fullName,
        phone,
        email,
        message
    };

    setSubmitButtonLoading(form, true, "Sending Message...");

    try {
        await submitToFormspree(payload);

        const modalHtml = `
            <div class="w-14 h-14 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto text-2xl mb-2">
                <i class="fa-solid fa-paper-plane"></i>
            </div>
            <h3 class="font-serif text-2xl font-bold text-navy-900">Message Received</h3>
            <p class="text-xs text-slate-500">Thank you for contacting The Gill Team.</p>
            <p class="text-xs text-slate-600 leading-relaxed my-3">
                Your inquiry has been sent to our team. One of our senior agents will reach out shortly, or you can call us directly at <strong>(209) 631-3616</strong>.
            </p>
        `;
        openModal(modalHtml);
        form.reset();
    } catch (err) {
        showSubmissionErrorModal(err.message);
    } finally {
        setSubmitButtonLoading(form, false);
    }
}

// ------------------------------------------
// 9. Local Market Insight Modal
// ------------------------------------------
function openCityInsight(city, medianPrice, avgDom, pricePerSqft, yoyChange) {
    const modalHtml = `
        <div class="w-12 h-12 bg-navy-950 text-gold-400 rounded-xl flex items-center justify-center mx-auto text-xl mb-2">
            <i class="fa-solid fa-building-user"></i>
        </div>
        <h3 class="font-serif text-2xl font-bold text-navy-900">${escapeHtml(city)} Market Insight</h3>
        <p class="text-xs text-slate-500">30-Day Real Estate Snapshot</p>
        
        <div class="grid grid-cols-2 gap-3 my-4 text-left">
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span class="text-[10px] text-slate-400 uppercase font-bold">Median Price</span>
                <p class="font-bold text-navy-900 text-base">${escapeHtml(medianPrice)}</p>
            </div>
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span class="text-[10px] text-slate-400 uppercase font-bold">Days on Market</span>
                <p class="font-bold text-navy-900 text-base">${escapeHtml(avgDom)}</p>
            </div>
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span class="text-[10px] text-slate-400 uppercase font-bold">Price / SqFt</span>
                <p class="font-bold text-navy-900 text-base">${escapeHtml(pricePerSqft)}</p>
            </div>
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span class="text-[10px] text-slate-400 uppercase font-bold">YoY Growth</span>
                <p class="font-bold text-emerald-600 text-base">${escapeHtml(yoyChange)}</p>
            </div>
        </div>
        <p class="text-xs text-slate-600 leading-relaxed">
            Thinking of buying or selling in <strong>${escapeHtml(city)}</strong>? Request a custom neighborhood report tailored to your neighborhood.
        </p>
    `;
    openModal(modalHtml);
}

// ------------------------------------------
// 10. Mortgage & Equity Savings Calculator
// ------------------------------------------
function syncExtraPayment(value) {
    const displayEl = document.getElementById("calc-extra-display");
    if (displayEl) {
        displayEl.innerText = "$" + parseInt(value || 0, 10).toLocaleString();
    }
    calculateMortgageSavings();
}

function calculateMortgageSavings() {
    const homeValueInput = document.getElementById("calc-home-value");
    const downPaymentInput = document.getElementById("calc-down-payment");
    const loanBalanceInput = document.getElementById("calc-loan-balance");
    const rateInput = document.getElementById("calc-rate");
    const termInput = document.getElementById("calc-term");
    const extraSliderInput = document.getElementById("calc-extra-slider");

    if (!rateInput || !termInput || !extraSliderInput) return;

    let balance = 0;
    if (loanBalanceInput) {
        balance = Math.max(0, parseFloat(loanBalanceInput.value) || 0);
    } else {
        const homeValue = parseFloat(homeValueInput?.value) || 0;
        const downPayment = parseFloat(downPaymentInput?.value) || 0;
        balance = Math.max(0, homeValue - downPayment);
    }

    const annualRate = parseFloat(rateInput.value) || 0;
    const years = parseInt(termInput.value, 10) || 30;
    const extraPayment = Math.max(0, parseFloat(extraSliderInput.value) || 0);

    if (balance <= 0 || annualRate <= 0) return;

    const monthlyRate = annualRate / 100 / 12;
    const totalMonthsStd = years * 12;

    const stdMonthlyPayment =
        (balance * (monthlyRate * Math.pow(1 + monthlyRate, totalMonthsStd))) /
        (Math.pow(1 + monthlyRate, totalMonthsStd) - 1);
    const stdTotalInterest = stdMonthlyPayment * totalMonthsStd - balance;

    let currentBalance = balance;
    let accMonths = 0;
    let accTotalInterest = 0;
    const accMonthlyPayment = stdMonthlyPayment + extraPayment;

    while (currentBalance > 0 && accMonths < totalMonthsStd) {
        const interestForMonth = currentBalance * monthlyRate;
        let principalForMonth = accMonthlyPayment - interestForMonth;

        if (principalForMonth <= 0) {
            break;
        }
        if (currentBalance < principalForMonth) {
            principalForMonth = currentBalance;
        }

        accTotalInterest += interestForMonth;
        currentBalance -= principalForMonth;
        accMonths++;
    }

    const interestSaved = Math.max(0, stdTotalInterest - accTotalInterest);
    const monthsSaved = Math.max(0, totalMonthsStd - accMonths);
    const yearsSavedInt = Math.floor(monthsSaved / 12);
    const remMonthsSaved = monthsSaved % 12;

    const interestSavedEl = document.getElementById("calc-interest-saved-display");
    const yearsSavedEl = document.getElementById("calc-years-saved-display");
    const stdMonthlyEl = document.getElementById("calc-std-monthly");
    const accMonthlyEl = document.getElementById("calc-acc-monthly");
    const stdTermLabelEl = document.getElementById("calc-std-term-label");
    const accTermLabelEl = document.getElementById("calc-acc-term-label");
    const accBarEl = document.getElementById("calc-acc-bar");

    if (interestSavedEl) {
        interestSavedEl.innerText = "$" + Math.round(interestSaved).toLocaleString();
    }

    if (yearsSavedEl) {
        if (monthsSaved > 0) {
            yearsSavedEl.innerText = `${yearsSavedInt} Yrs & ${remMonthsSaved} Mos`;
        } else {
            yearsSavedEl.innerText = "0 Years";
        }
    }

    if (stdMonthlyEl) {
        stdMonthlyEl.innerText = "$" + Math.round(stdMonthlyPayment).toLocaleString();
    }
    if (accMonthlyEl) {
        accMonthlyEl.innerText = "$" + Math.round(accMonthlyPayment).toLocaleString();
    }

    if (stdTermLabelEl) {
        stdTermLabelEl.innerText = `${years.toFixed(1)} Years`;
    }
    if (accTermLabelEl) {
        accTermLabelEl.innerText = `${(accMonths / 12).toFixed(1)} Years`;
    }

    if (accBarEl) {
        const percentWidth = Math.min(100, Math.max(15, (accMonths / totalMonthsStd) * 100));
        accBarEl.style.width = percentWidth + "%";
    }
}

// ------------------------------------------
// 11. Mortgage & Equity Consultation Modal
// ------------------------------------------
function openEquityConsultationModal() {
    const savedText =
        document.getElementById("calc-interest-saved-display")?.innerText || "$0";
    const timeSavedText =
        document.getElementById("calc-years-saved-display")?.innerText || "0 Years";

    const modalHtml = `
        <div class="w-12 h-12 bg-gold-100 text-gold-600 rounded-xl flex items-center justify-center mx-auto text-xl mb-2">
            <i class="fa-solid fa-chart-line"></i>
        </div>
        <h3 class="font-serif text-2xl font-bold text-navy-900">Pre-Approval & Rate Strategy</h3>
        <p class="text-xs text-slate-500">Lock in your calculated savings of <strong>${escapeHtml(savedText)}</strong> (${escapeHtml(timeSavedText)})</p>

        <form id="calculator-lead-form" onsubmit="handleCalculatorLeadSubmit(event)" class="space-y-3 text-left mt-4">
            <div>
                <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">Full Name *</label>
                <input type="text" required placeholder="Alex Johnson" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-gold-500">
            </div>
            <div class="grid grid-cols-2 gap-3">
                <div>
                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">Phone *</label>
                    <input type="tel" required placeholder="(209) 000-0000" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-gold-500">
                </div>
                <div>
                    <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">Email *</label>
                    <input type="email" required placeholder="alex@example.com" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-gold-500">
                </div>
            </div>
            <button type="submit" class="w-full py-3 px-4 bg-gold-600 hover:bg-gold-700 text-white font-bold rounded-xl shadow-lg transition-all text-xs flex items-center justify-center space-x-2">
                <span>Schedule Free Strategy Call</span>
                <i class="fa-solid fa-arrow-right"></i>
            </button>
        </form>
    `;
    openModal(modalHtml);
}

async function handleCalculatorLeadSubmit(event) {
    event.preventDefault();
    const form = event.target;

    const nameInput = form.querySelector('input[type="text"]');
    const phoneInput = form.querySelector('input[type="tel"]');
    const emailInput = form.querySelector('input[type="email"]');

    const homeValue = document.getElementById("calc-home-value")?.value || "";
    const downPayment = document.getElementById("calc-down-payment")?.value || "";
    const loanBalance = document.getElementById("calc-loan-balance")?.value || "";
    const interestRate = document.getElementById("calc-rate")?.value || "";
    const termYears = document.getElementById("calc-term")?.value || "";
    const extraMonthly = document.getElementById("calc-extra-slider")?.value || "0";
    const estimatedInterestSaved =
        document.getElementById("calc-interest-saved-display")?.innerText || "";
    const estimatedTimeSaved =
        document.getElementById("calc-years-saved-display")?.innerText || "";

    const payload = {
        _subject: `New Equity & Mortgage Strategy Request (${estimatedInterestSaved})`,
        form_type: "Mortgage & Equity Savings Consultation",
        full_name: nameInput?.value?.trim() || "",
        phone: phoneInput?.value?.trim() || "",
        email: emailInput?.value?.trim() || "",
        home_value: homeValue,
        down_payment: downPayment,
        loan_balance: loanBalance,
        interest_rate_pct: interestRate,
        loan_term_years: termYears,
        extra_monthly_principal: extraMonthly,
        estimated_interest_saved: estimatedInterestSaved,
        estimated_time_saved: estimatedTimeSaved
    };

    setSubmitButtonLoading(form, true, "Scheduling...");

    try {
        await submitToFormspree(payload);

        const modalHtml = `
            <div class="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl mb-2">
                <i class="fa-solid fa-check"></i>
            </div>
            <h3 class="font-serif text-2xl font-bold text-navy-900">Strategy Session Scheduled!</h3>
            <p class="text-xs text-slate-500">Your details and mortgage savings scenario have been sent to The Gill Team.</p>
        `;
        openModal(modalHtml);
        form.reset();
    } catch (err) {
        showSubmissionErrorModal(err.message);
    } finally {
        setSubmitButtonLoading(form, false);
    }
}

// Initialize Market Hub and Calculator on DOMContentLoaded
window.addEventListener("DOMContentLoaded", () => {
    initMarketHub();
    calculateMortgageSavings();
});