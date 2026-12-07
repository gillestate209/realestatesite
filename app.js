// Mobile Navigation Toggle Logic
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const menuIcon = document.getElementById('menu-icon');
const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        const isHidden = mobileMenu.classList.contains('hidden');
        if (isHidden) {
            mobileMenu.classList.remove('hidden');
            menuIcon.classList.remove('fa-bars');
            menuIcon.classList.add('fa-xmark');
        } else {
            mobileMenu.classList.add('hidden');
            menuIcon.classList.remove('fa-xmark');
            menuIcon.classList.add('fa-bars');
        }
    });
}

mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        menuIcon.classList.remove('fa-xmark');
        menuIcon.classList.add('fa-bars');
    });
});

// Hero Dual Tab Switcher Logic
function switchTab(tab) {
    const valuationBtn = document.getElementById('tab-valuation-btn');
    const offmarketBtn = document.getElementById('tab-offmarket-btn');
    const valuationContent = document.getElementById('tab-valuation-content');
    const offmarketContent = document.getElementById('tab-offmarket-content');

    if (tab === 'valuation') {
        valuationBtn.className = 'py-3.5 px-4 text-xs sm:text-sm font-bold rounded-2xl transition-all duration-200 text-navy-900 bg-white shadow-sm flex items-center justify-center space-x-2';
        offmarketBtn.className = 'py-3.5 px-4 text-xs sm:text-sm font-bold rounded-2xl transition-all duration-200 text-slate-600 hover:text-navy-900 flex items-center justify-center space-x-2';
        
        valuationContent.classList.remove('hidden');
        offmarketContent.classList.add('hidden');
    } else {
        offmarketBtn.className = 'py-3.5 px-4 text-xs sm:text-sm font-bold rounded-2xl transition-all duration-200 text-navy-900 bg-white shadow-sm flex items-center justify-center space-x-2';
        valuationBtn.className = 'py-3.5 px-4 text-xs sm:text-sm font-bold rounded-2xl transition-all duration-200 text-slate-600 hover:text-navy-900 flex items-center justify-center space-x-2';
        
        offmarketContent.classList.remove('hidden');
        valuationContent.classList.add('hidden');
    }
}

// Modal Control Logic
function showModal(htmlContent) {
    const backdrop = document.getElementById('modal-backdrop');
    const container = document.getElementById('modal-content');
    container.innerHTML = htmlContent;
    backdrop.classList.remove('hidden');
}

function closeModal() {
    const backdrop = document.getElementById('modal-backdrop');
    backdrop.classList.add('hidden');
}

document.getElementById('modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') {
        closeModal();
    }
});

// Form Handlers
function handleValuationSubmit(event) {
    event.preventDefault();
    const estLow = 620000;
    const estHigh = 655000;

    const modalHtml = `
        <div class="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl mb-2">
            <i class="fa-solid fa-calculator"></i>
        </div>
        <h3 class="font-serif text-2xl font-bold text-navy-900">Valuation Preview Generated!</h3>
        <p class="text-xs text-slate-500">Based on recent neighborhood sales data in your zip code:</p>
        <div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl my-3">
            <span class="text-xs text-slate-500 block uppercase font-bold tracking-wider">Estimated Home Value Range</span>
            <span class="text-2xl font-serif font-bold text-gold-600">$${estLow.toLocaleString()} - $${estHigh.toLocaleString()}</span>
        </div>
        <p class="text-xs text-slate-600 leading-relaxed">
            Thank you! A detailed multi-page Comparative Market Analysis (CMA) report has been dispatched to your email. Our local specialist will reach out shortly.
        </p>
    `;
    showModal(modalHtml);
    event.target.reset();
}

function handleOffMarketSubmit(event) {
    event.preventDefault();
    const modalHtml = `
        <div class="w-14 h-14 bg-gold-100 text-gold-600 rounded-full flex items-center justify-center mx-auto text-2xl mb-2">
            <i class="fa-solid fa-crown"></i>
        </div>
        <h3 class="font-serif text-2xl font-bold text-navy-900">VIP Off-Market List Confirmed!</h3>
        <p class="text-xs text-slate-500">Welcome to The Gill Team Exclusive Buyer Circle.</p>
        <div class="p-4 bg-navy-900 text-white rounded-2xl my-3 text-left space-y-2">
            <div class="flex items-center space-x-2 text-gold-400 text-xs font-bold">
                <i class="fa-solid fa-check-circle"></i>
                <span>Priority Alerts Activated</span>
            </div>
            <p class="text-xs text-slate-300">You will receive SMS and email alerts within 15 minutes of any new unlisted seller leads in your target budget.</p>
        </div>
    `;
    showModal(modalHtml);
    event.target.reset();
}

function handleContactSubmit(event) {
    event.preventDefault();
    const modalHtml = `
        <div class="w-14 h-14 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto text-2xl mb-2">
            <i class="fa-solid fa-paper-plane"></i>
        </div>
        <h3 class="font-serif text-2xl font-bold text-navy-900">Consultation Request Received</h3>
        <p class="text-xs text-slate-500">Thank you for reaching out to The Gill Team.</p>
        <p class="text-xs text-slate-600 leading-relaxed my-3">
            One of our senior Central Valley agents will call you back within 1-2 business hours. For immediate assistance, feel free to call us at <strong>(209) 555-0199</strong>.
        </p>
    `;
    showModal(modalHtml);
    event.target.reset();
}

function openCityInsight(city, price, days, trend) {
    const modalHtml = `
        <div class="w-12 h-12 bg-navy-900 text-gold-400 rounded-xl flex items-center justify-center mx-auto text-xl mb-2">
            <i class="fa-solid fa-building-user"></i>
        </div>
        <h3 class="font-serif text-2xl font-bold text-navy-900">${city} Market Breakdown</h3>
        <p class="text-xs text-slate-500">Latest 30-Day Real Estate Snapshot</p>
        
        <div class="grid grid-cols-2 gap-3 my-4 text-left">
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span class="text-[10px] text-slate-400 uppercase font-bold">Median Price</span>
                <p class="font-bold text-navy-900 text-base">${price}</p>
            </div>
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span class="text-[10px] text-slate-400 uppercase font-bold">Market Velocity</span>
                <p class="font-bold text-navy-900 text-base">${days}</p>
            </div>
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span class="text-[10px] text-slate-400 uppercase font-bold">YoY Appreciation</span>
                <p class="font-bold text-emerald-600 text-base">${trend}</p>
            </div>
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span class="text-[10px] text-slate-400 uppercase font-bold">List-to-Sale Ratio</span>
                <p class="font-bold text-navy-900 text-base">99.8%</p>
            </div>
        </div>
        <p class="text-xs text-slate-600 leading-relaxed">
            Thinking of buying or selling in <strong>${city}</strong>? Get a full customized neighborhood report delivered to your inbox.
        </p>
    `;
    showModal(modalHtml);
}

// Mortgage Calculator Logic
function syncExtraPayment(value) {
    document.getElementById('calc-extra-display').innerText = '$' + parseInt(value).toLocaleString();
    calculateMortgageSavings();
}

function calculateMortgageSavings() {
    const homeValue = parseFloat(document.getElementById('calc-home-value').value) || 0;
    const balance = parseFloat(document.getElementById('calc-loan-balance').value) || 0;
    const annualRate = parseFloat(document.getElementById('calc-rate').value) || 0;
    const years = parseInt(document.getElementById('calc-term').value) || 30;
    const extraPayment = parseFloat(document.getElementById('calc-extra-slider').value) || 0;

    if (balance <= 0 || annualRate <= 0) return;

    const monthlyRate = (annualRate / 100) / 12;
    const totalMonthsStd = years * 12;

    const stdMonthlyPayment = balance * (monthlyRate * Math.pow(1 + monthlyRate, totalMonthsStd)) / (Math.pow(1 + monthlyRate, totalMonthsStd) - 1);
    const stdTotalInterest = (stdMonthlyPayment * totalMonthsStd) - balance;

    let currentBalance = balance;
    let accMonths = 0;
    let accTotalInterest = 0;
    const accMonthlyPayment = stdMonthlyPayment + extraPayment;

    while (currentBalance > 0 && accMonths < totalMonthsStd) {
        const interestForMonth = currentBalance * monthlyRate;
        let principalForMonth = accMonthlyPayment - interestForMonth;

        if (currentBalance < principalForMonth) {
            principalForMonth = currentBalance;
        }

        accTotalInterest += interestForMonth;
        currentBalance -= principalForMonth;
        accMonths++;
    }

    const interestSaved = Math.max(0, stdTotalInterest - accTotalInterest);
    const monthsSaved = totalMonthsStd - accMonths;
    const yearsSavedInt = Math.floor(monthsSaved / 12);
    const remMonthsSaved = monthsSaved % 12;

    document.getElementById('calc-interest-saved-display').innerText = '$' + Math.round(interestSaved).toLocaleString();
    
    if (monthsSaved > 0) {
        document.getElementById('calc-years-saved-display').innerText = `${yearsSavedInt} Yrs & ${remMonthsSaved} Mos`;
    } else {
        document.getElementById('calc-years-saved-display').innerText = `0 Years`;
    }

    document.getElementById('calc-std-monthly').innerText = '$' + Math.round(stdMonthlyPayment).toLocaleString();
    document.getElementById('calc-acc-monthly').innerText = '$' + Math.round(accMonthlyPayment).toLocaleString();

    document.getElementById('calc-std-term-label').innerText = `${years.toFixed(1)} Years`;
    document.getElementById('calc-acc-term-label').innerText = `${(accMonths / 12).toFixed(1)} Years`;

    const percentWidth = Math.min(100, Math.max(15, (accMonths / totalMonthsStd) * 100));
    document.getElementById('calc-acc-bar').style.width = percentWidth + '%';
}

function openEquityConsultationModal() {
    const savedText = document.getElementById('calc-interest-saved-display').innerText;
    const timeSavedText = document.getElementById('calc-years-saved-display').innerText;

    const modalHtml = `
        <div class="w-12 h-12 bg-gold-100 text-gold-600 rounded-xl flex items-center justify-center mx-auto text-xl mb-2">
            <i class="fa-solid fa-chart-line"></i>
        </div>
        <h3 class="font-serif text-2xl font-bold text-navy-900">Custom Equity & Refinance Analysis</h3>
        <p class="text-xs text-slate-500">Lock in your calculated savings of <strong>${savedText}</strong></p>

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
    showModal(modalHtml);
}

function handleCalculatorLeadSubmit(event) {
    event.preventDefault();
    const modalHtml = `
        <div class="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl mb-2">
            <i class="fa-solid fa-check"></i>
        </div>
        <h3 class="font-serif text-2xl font-bold text-navy-900">Strategy Session Booked!</h3>
        <p class="text-xs text-slate-500">Thank you for requesting an equity strategy review.</p>
    `;
    showModal(modalHtml);
}

window.addEventListener('DOMContentLoaded', () => {
    calculateMortgageSavings();
});