// State
let currency = 'USD';
const currencySymbols = { USD: '$', EUR: '€', GBP: '£', ZAR: 'R' };

// Default values
const defaults = {
  balance: 5000,
  apr: 22.99,
  payment: 200,
  fees: 0,
  newSpending: 0,
  timeLimit: 60,
  oneTimePayment: 0
};

// URL parameter keys (short for cleaner URLs)
const paramKeys = {
  balance: 'b',
  apr: 'a',
  payment: 'p',
  fees: 'f',
  newSpending: 's',
  timeLimit: 't',
  oneTimePayment: 'o'
};

// Read URL parameters and set input values
function loadFromURL() {
  const params = new URLSearchParams(window.location.search);
  
  // Load currency
  const urlCurrency = params.get('c');
  if (urlCurrency && currencySymbols[urlCurrency]) {
    currency = urlCurrency;
    document.querySelector('.currency-btn.active')?.classList.remove('active');
    document.querySelector(`.currency-btn[data-currency="${currency}"]`)?.classList.add('active');
  }
  
  // Load input values
  for (const [key, shortKey] of Object.entries(paramKeys)) {
    const value = params.get(shortKey);
    if (value !== null) {
      const el = document.getElementById(key);
      if (el) el.value = value;
    }
  }
  
  updateCurrencySymbols();
}

// Update URL with current values (only non-default values)
function updateURL() {
  const params = new URLSearchParams();
  
  // Add currency if not USD
  if (currency !== 'USD') {
    params.set('c', currency);
  }
  
  // Add input values
  for (const [key, shortKey] of Object.entries(paramKeys)) {
    const el = document.getElementById(key);
    if (el) {
      const value = parseFloat(el.value);
      if (value !== defaults[key]) {
        params.set(shortKey, el.value);
      }
    }
  }
  const newURL = params.toString() 
    ? `${window.location.pathname}?${params.toString()}`
    : window.location.pathname;
  window.history.replaceState({}, '', newURL);
}

// Update currency symbols in the UI
function updateCurrencySymbols() {
  const symbol = currencySymbols[currency];
  document.querySelectorAll('[id^="currencySymbol"]').forEach(el => {
    el.textContent = symbol;
  });
}

// Elements
const elements = {
  balance: document.getElementById('balance'),
  apr: document.getElementById('apr'),
  payment: document.getElementById('payment'),
  fees: document.getElementById('fees'),
  newSpending: document.getElementById('newSpending'),
  timeLimit: document.getElementById('timeLimit'),
  oneTimePayment: document.getElementById('oneTimePayment'),
  warningBanner: document.getElementById('warningBanner'),
  warningText: document.getElementById('warningText'),
  summaryText: document.getElementById('summaryText'),
  monthsToPayoff: document.getElementById('monthsToPayoff'),
  totalInterest: document.getElementById('totalInterest'),
  totalFees: document.getElementById('totalFees'),
  totalPaid: document.getElementById('totalPaid'),
  finalBalance: document.getElementById('finalBalance'),
  interestSaved: document.getElementById('interestSaved'),
  eduInterest: document.getElementById('eduInterest'),
  eduMinTime: document.getElementById('eduMinTime'),
  eduFeesTotal: document.getElementById('eduFeesTotal'),
  legendPrincipal: document.getElementById('legendPrincipal'),
  legendInterest: document.getElementById('legendInterest'),
  legendFees: document.getElementById('legendFees'),
  barPrincipal: document.getElementById('barPrincipal'),
  barInterest: document.getElementById('barInterest'),
  barFees: document.getElementById('barFees'),
  chartLine: document.getElementById('chartLine'),
  chartArea: document.getElementById('chartArea'),
  chartGrid: document.getElementById('chartGrid'),
  chartAxis: document.getElementById('chartAxis'),
};

// Format currency
function formatCurrency(amount, compact = false) {
  const absAmount = Math.abs(amount);
  if (compact && absAmount >= 1000) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(amount);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

// Simulation
function runSimulation(params) {
  const { balance, apr, payment, fees, newSpending, timeLimit, oneTimePayment } = params;
  const monthlyRate = apr / 100 / 12;
  
  let currentBalance = balance - oneTimePayment;
  if (currentBalance < 0) currentBalance = 0;
  
  const balanceHistory = [currentBalance];
  let totalInterestPaid = 0;
  let totalFeesPaid = 0;
  let totalPaid = oneTimePayment;
  let month = 0;
  let paidOff = currentBalance === 0;
  let debtGrowing = false;

  // Check if debt will grow based on next month's balance/charges
  const monthlyInterest = (currentBalance + newSpending) * monthlyRate;
  if (payment <= monthlyInterest + newSpending + fees && (currentBalance > 0 || newSpending > 0)) {
    debtGrowing = true;
  }

  while (month < timeLimit && currentBalance > 0) {
    month++;
    
    // Add new spending
    currentBalance += newSpending;
    
    // Calculate interest
    const interest = currentBalance * monthlyRate;
    currentBalance += interest;
    totalInterestPaid += interest;
    
    // Apply payment
    const actualPayment = Math.min(payment, currentBalance);
    currentBalance -= actualPayment;
    totalPaid += actualPayment;
    
    // Apply fees
    if (currentBalance > 0) {
      currentBalance += fees;
      totalFeesPaid += fees;
    }
    
    // Record balance
    balanceHistory.push(Math.max(0, currentBalance));
    
    if (currentBalance <= 0) {
      paidOff = true;
      currentBalance = 0;
    }
  }

  return {
    months: month,
    paidOff,
    totalInterestPaid,
    totalFeesPaid,
    totalPaid,
    finalBalance: currentBalance,
    balanceHistory,
    debtGrowing,
    monthlyInterest
  };
}

// Calculate minimum payment scenario
function calcMinimumPayment(balance, apr) {
  // Typical minimum is 2% of balance or $25, whichever is greater
  return Math.max(balance * 0.02, 25);
}

// Update UI
function updateUI() {
  const params = {
    balance: parseFloat(elements.balance.value) || 0,
    apr: parseFloat(elements.apr.value) || 0,
    payment: parseFloat(elements.payment.value) || 0,
    fees: parseFloat(elements.fees.value) || 0,
    newSpending: parseFloat(elements.newSpending.value) || 0,
    timeLimit: parseInt(elements.timeLimit.value) || 60,
    oneTimePayment: parseFloat(elements.oneTimePayment.value) || 0
  };

  const result = runSimulation(params);

  // Warning banner
  if (result.debtGrowing && !result.paidOff) {
    elements.warningBanner.classList.add('visible');
    elements.warningText.textContent = "Your debt will grow! Payment doesn't cover interest and new spending.";
  } else {
    elements.warningBanner.classList.remove('visible');
  }

  // Summary
  if (result.paidOff) {
    const years = Math.floor(result.months / 12);
    const months = result.months % 12;
    let timeStr = '';
    if (years > 0) timeStr += `${years} year${years > 1 ? 's' : ''}`;
    if (months > 0) timeStr += `${years > 0 ? ' and ' : ''}${months} month${months > 1 ? 's' : ''}`;
    if (!timeStr) timeStr = 'immediately';
    
    elements.summaryText.innerHTML = `You'll be <span class="highlight amount">debt-free</span> in <span class="highlight time">${timeStr}</span>. ` +
      `You'll pay <span class="highlight warning">${formatCurrency(result.totalInterestPaid)}</span> in interest` +
      (result.totalFeesPaid > 0 ? ` and <span class="highlight danger">${formatCurrency(result.totalFeesPaid)}</span> in fees` : '') + '.';
  } else {
    elements.summaryText.innerHTML = `After <span class="highlight time">${params.timeLimit} months</span>, you'll still owe ` +
      `<span class="highlight danger">${formatCurrency(result.finalBalance)}</span>. ` +
      `Increase your payment to pay off faster.`;
  }

  // Metrics
  elements.monthsToPayoff.textContent = result.paidOff ? result.months : `${params.timeLimit}+`;
  elements.totalInterest.textContent = formatCurrency(result.totalInterestPaid, true);
  elements.totalFees.textContent = formatCurrency(result.totalFeesPaid, true);
  elements.totalPaid.textContent = formatCurrency(result.totalPaid, true);
  elements.finalBalance.textContent = formatCurrency(result.finalBalance, true);

  // Interest saved (compared to minimum payment)
  const minPayment = calcMinimumPayment(params.balance, params.apr);
  const minResult = runSimulation({ ...params, payment: minPayment });
  const interestSaved = minResult.totalInterestPaid - result.totalInterestPaid;
  elements.interestSaved.textContent = interestSaved > 0 ? formatCurrency(interestSaved, true) : '—';

  // Education cards
  elements.eduInterest.textContent = formatCurrency(result.monthlyInterest);
  
  const minYears = minResult.paidOff ? (minResult.months / 12).toFixed(1) : '10+';
  elements.eduMinTime.textContent = `${minYears} years`;
  
  const yearlyFees = params.fees * 12;
  elements.eduFeesTotal.textContent = `${formatCurrency(yearlyFees)}/yr`;

  // Stacked bar
  const principal = params.balance;
  const totalPayments = result.totalInterestPaid + result.totalFeesPaid + principal;
  if (totalPayments > 0) {
    const pPct = (principal / totalPayments) * 100;
    const iPct = (result.totalInterestPaid / totalPayments) * 100;
    const fPct = (result.totalFeesPaid / totalPayments) * 100;
    
    elements.barPrincipal.style.flex = pPct;
    elements.barInterest.style.flex = iPct;
    elements.barFees.style.flex = fPct;
    
    elements.barPrincipal.textContent = pPct > 15 ? `${pPct.toFixed(0)}%` : '';
    elements.barInterest.textContent = iPct > 10 ? `${iPct.toFixed(0)}%` : '';
    elements.barFees.textContent = fPct > 8 ? `${fPct.toFixed(0)}%` : '';
  }

  elements.legendPrincipal.textContent = formatCurrency(principal);
  elements.legendInterest.textContent = formatCurrency(result.totalInterestPaid);
  elements.legendFees.textContent = formatCurrency(result.totalFeesPaid);

  // Line chart
  drawLineChart(result.balanceHistory);

  // Update URL for sharing
  updateURL();
}

// Draw line chart
function drawLineChart(data) {
  const plotData = data.length === 1 ? [data[0], data[0]] : data;
  if (plotData.length < 2) {
    elements.chartLine.setAttribute('d', '');
    elements.chartArea.setAttribute('d', '');
    elements.chartGrid.innerHTML = '';
    elements.chartAxis.innerHTML = '';
    return;
  }

  const width = 500;
  const height = 200;
  const padding = { top: 20, right: 20, bottom: 30, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const maxBalance = Math.max(...plotData, 1);
  const xScale = (i) => padding.left + (i / (plotData.length - 1)) * chartWidth;
  const yScale = (v) => padding.top + chartHeight - (v / maxBalance) * chartHeight;

  // Draw grid
  let gridHTML = '';
  for (let i = 0; i <= 4; i++) {
    const y = padding.top + (i / 4) * chartHeight;
    gridHTML += `<line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" />`;
  }
  elements.chartGrid.innerHTML = gridHTML;

  // Draw axis labels
  let axisHTML = '';
  // Y axis
  for (let i = 0; i <= 4; i++) {
    const value = maxBalance * (1 - i / 4);
    const y = padding.top + (i / 4) * chartHeight;
    axisHTML += `<text x="${padding.left - 8}" y="${y + 4}" text-anchor="end">${formatCurrency(value, true)}</text>`;
  }
  // X axis
  const months = plotData.length - 1;
  const xLabels = Array.from(new Set([0, Math.floor(months / 2), months]));
  xLabels.forEach(m => {
    if (m <= months) {
      axisHTML += `<text x="${xScale(m)}" y="${height - 8}" text-anchor="middle">${m}mo</text>`;
    }
  });
  elements.chartAxis.innerHTML = axisHTML;

  // Draw line
  const points = plotData.map((v, i) => `${xScale(i)},${yScale(v)}`);
  elements.chartLine.setAttribute('d', `M${points.join(' L')}`);

  // Draw area
  const areaPath = `M${xScale(0)},${yScale(0)} L${points.join(' L')} L${xScale(plotData.length - 1)},${height - padding.bottom} L${xScale(0)},${height - padding.bottom} Z`;
  elements.chartArea.setAttribute('d', areaPath);
}

// Presets
document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const preset = btn.dataset.preset;
    const balance = parseFloat(elements.balance.value) || 5000;
    
    switch (preset) {
      case 'minimum':
        elements.payment.value = Math.max(balance * 0.02, 25).toFixed(0);
        elements.newSpending.value = 0;
        break;
      case 'noSpending':
        elements.newSpending.value = 0;
        break;
      case 'extra100':
        elements.payment.value = parseFloat(elements.payment.value) + 100;
        break;
    }
    updateUI();
  });
});

// Currency toggle
document.querySelectorAll('.currency-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelector('.currency-btn.active').classList.remove('active');
    btn.classList.add('active');
    currency = btn.dataset.currency;
    updateCurrencySymbols();
    updateUI();
  });
});

// Input listeners
const inputs = ['balance', 'apr', 'payment', 'fees', 'newSpending', 'timeLimit', 'oneTimePayment'];
inputs.forEach(id => {
  elements[id].addEventListener('input', updateUI);
});

// Theme toggle
const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
  const root = document.documentElement;
  const saved = window.localStorage.getItem('theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initial = saved || (prefersDark ? 'dark' : 'light');

  const applyTheme = (theme, persist) => {
    root.setAttribute('data-theme', theme);
    themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    if (persist) window.localStorage.setItem('theme', theme);
  };

  applyTheme(initial, false);

  themeToggle.addEventListener('click', () => {
    const current = root.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
  });

  // Listen for system theme changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!window.localStorage.getItem('theme')) {
      applyTheme(e.matches ? 'dark' : 'light', false);
    }
  });
}

// Load from URL and initialize
loadFromURL();
updateUI();
