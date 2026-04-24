// ===== Dark / Light Mode =====
(function () {
  const saved = localStorage.getItem('gcTheme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
})();

document.addEventListener('DOMContentLoaded', function () {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  btn.addEventListener('click', function () {
    const current = document.documentElement.getAttribute('data-theme');
    const next    = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('gcTheme', next);
  });
});

// Nav active state
(function () {
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
})();

// Hamburger
const hamburger = document.querySelector('.hamburger');
const mobileMenu = document.querySelector('.mobile-menu');
if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
  });
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

// Contact form
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const btn = this.querySelector('button[type=submit]');
    btn.textContent = 'Sending…';
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = 'Message Sent ✓';
      btn.style.background = '#16a34a';
      this.reset();
      setTimeout(() => {
        btn.textContent = 'Send Message';
        btn.style.background = '';
        btn.disabled = false;
      }, 3000);
    }, 1200);
  });
}

// GST Calculator
const gstForm = document.getElementById('gstCalc');
if (gstForm) {
  gstForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const amount = parseFloat(document.getElementById('gstAmount').value) || 0;
    const rate   = parseFloat(document.getElementById('gstRate').value) || 0;
    const type   = document.getElementById('gstType').value;
    let base, gstAmt, total;
    if (type === 'exclusive') {
      base = amount; gstAmt = amount * rate / 100; total = amount + gstAmt;
    } else {
      total = amount; base = amount / (1 + rate / 100); gstAmt = total - base;
    }
    document.getElementById('gstResult').classList.add('show');
    document.getElementById('gstBase').textContent   = '₹' + base.toFixed(2);
    document.getElementById('gstTaxAmt').textContent = '₹' + gstAmt.toFixed(2);
    document.getElementById('gstTotal').textContent  = '₹' + total.toFixed(2);
    const half = gstAmt / 2;
    document.getElementById('gstCGST').textContent  = '₹' + half.toFixed(2);
    document.getElementById('gstSGST').textContent  = '₹' + half.toFixed(2);
    document.getElementById('gstIGST').textContent  = '₹' + gstAmt.toFixed(2);
  });
}

// Salary / TDS Calculator
const salaryForm = document.getElementById('salaryCalc');
if (salaryForm) {
  salaryForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const gross  = parseFloat(document.getElementById('grossSalary').value) || 0;
    const annual = gross * 12;
    const std    = 50000;
    const taxable = Math.max(annual - std, 0);
    let tax = 0;
    const slabs = [[300000,0],[300000,.05],[300000,.1],[300000,.15],[300000,.2],[Infinity,.3]];
    let rem = taxable;
    for (const [slab, rate] of slabs) {
      const apply = Math.min(rem, slab); tax += apply * rate; rem -= apply;
      if (rem <= 0) break;
    }
    const cess = tax * 0.04;
    const totalTax = tax + cess;
    const monthlyTDS = totalTax / 12;
    const pf = gross * 0.12;
    const esi = gross <= 21000 ? gross * 0.0075 : 0;
    const takeHome = gross - monthlyTDS - pf - esi;
    document.getElementById('salaryResult').classList.add('show');
    document.getElementById('salAnnual').textContent    = '₹' + annual.toLocaleString('en-IN');
    document.getElementById('salTaxable').textContent   = '₹' + taxable.toLocaleString('en-IN');
    document.getElementById('salAnnualTax').textContent = '₹' + totalTax.toFixed(2);
    document.getElementById('salMonthTDS').textContent  = '₹' + monthlyTDS.toFixed(2);
    document.getElementById('salPF').textContent        = '₹' + pf.toFixed(2);
    document.getElementById('salTakeHome').textContent  = '₹' + takeHome.toFixed(2);
  });
}

// EMI Calculator
const emiForm = document.getElementById('emiCalc');
if (emiForm) {
  emiForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const P = parseFloat(document.getElementById('loanAmt').value) || 0;
    const r = (parseFloat(document.getElementById('loanRate').value) || 0) / 12 / 100;
    const n = (parseFloat(document.getElementById('loanTenure').value) || 0) * 12;
    if (!P || !r || !n) return;
    const emi = P * r * Math.pow(1+r,n) / (Math.pow(1+r,n) - 1);
    const totalAmt = emi * n;
    const interest = totalAmt - P;
    document.getElementById('emiResult').classList.add('show');
    document.getElementById('emiMonthly').textContent  = '₹' + emi.toFixed(2);
    document.getElementById('emiInterest').textContent = '₹' + interest.toFixed(2);
    document.getElementById('emiTotal').textContent    = '₹' + totalAmt.toFixed(2);
  });
}

// Salary Deduction Calculator (ESI + PF + Net Take-Home)
const salDeductForm = document.getElementById('salDeductCalc');
if (salDeductForm) {
  salDeductForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const gross    = parseFloat(document.getElementById('sdGross').value) || 0;
    const basic    = parseFloat(document.getElementById('sdBasic').value) || 0;
    const otherDed = parseFloat(document.getElementById('sdOtherDed').value) || 0;
    const esiApply = document.getElementById('sdESIApply').checked && gross <= 21000;

    // ESI
    const esiEmp = esiApply ? gross * 0.0075 : 0;
    const esiEr  = esiApply ? gross * 0.0325 : 0;

    // PF — employee 12% of basic, capped at ₹15,000 basic
    const pfBasic = Math.min(basic, 15000);
    const pfEmp   = pfBasic * 0.12;
    const pfEr    = pfBasic * 0.12;

    // Net take-home
    const netHome = gross - esiEmp - pfEmp - otherDed;

    const fmt = n => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    document.getElementById('sdResult').classList.add('show');
    document.getElementById('sdResGross').textContent  = fmt(gross);
    document.getElementById('sdResESIEmp').textContent = esiApply ? '− ' + fmt(esiEmp) : 'Not Applicable';
    document.getElementById('sdResESIEr').textContent  = esiApply ? fmt(esiEr) : 'Not Applicable';
    document.getElementById('sdResPFEmp').textContent  = '− ' + fmt(pfEmp);
    document.getElementById('sdResPFEr').textContent   = fmt(pfEr);
    document.getElementById('sdResOther').textContent  = otherDed > 0 ? '− ' + fmt(otherDed) : '₹0.00';
    document.getElementById('sdResNet').textContent    = fmt(netHome);
  });
}

// PF Pension (EPS) Calculator
const epsForm = document.getElementById('epsCalc');
if (epsForm) {
  epsForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const rawSalary  = parseFloat(document.getElementById('epsSalary').value) || 0;
    const service    = parseFloat(document.getElementById('epsService').value) || 0;
    const salary     = Math.min(rawSalary, 15000);
    let pensionable  = service >= 20 ? service + 2 : service;
    pensionable      = Math.min(pensionable, 35);
    const monthly    = (salary * pensionable) / 70;
    const annual     = monthly * 12;
    document.getElementById('epsResult').classList.add('show');
    document.getElementById('epsSalaryUsed').textContent  = '₹' + salary.toLocaleString('en-IN');
    document.getElementById('epsServiceUsed').textContent = pensionable + ' years' + (service >= 20 ? ' (+2 bonus)' : '');
    document.getElementById('epsMonthly').textContent     = '₹' + monthly.toFixed(2);
    document.getElementById('epsAnnual').textContent      = '₹' + annual.toFixed(2);
  });
}

// EDLI Calculator
const edliForm = document.getElementById('edliCalc');
if (edliForm) {
  edliForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const rawWage  = parseFloat(document.getElementById('edliWage').value) || 0;
    const pfBalance= parseFloat(document.getElementById('edliPFBalance').value) || 0;
    const wage     = Math.min(rawWage, 15000);
    const base     = 30 * wage;
    const bonus    = Math.min(pfBalance * 0.5, 150000);
    let edli       = base + bonus;
    edli           = Math.max(edli, 250000);
    edli           = Math.min(edli, 700000);
    document.getElementById('edliResult').classList.add('show');
    document.getElementById('edliWageUsed').textContent = '₹' + wage.toLocaleString('en-IN');
    document.getElementById('edliBase').textContent     = '₹' + base.toLocaleString('en-IN');
    document.getElementById('edliBonus').textContent    = '₹' + bonus.toLocaleString('en-IN');
    document.getElementById('edliTotal').textContent    = '₹' + edli.toLocaleString('en-IN');
  });
}

// ===== Page Transition (Slide Push/Pull) =====
// Native View Transitions API handles modern browsers via CSS.
// Fallback for browsers without support.
(function () {
  if (typeof CSS === 'undefined' || !CSS.supports('view-transition-name', 'none')) {
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a[href]');
      if (!link) return;
      var href = link.getAttribute('href');
      if (
        href &&
        !href.startsWith('#') &&
        !href.startsWith('http') &&
        !href.startsWith('tel:') &&
        !href.startsWith('mailto:') &&
        !e.ctrlKey && !e.metaKey && !e.shiftKey
      ) {
        e.preventDefault();
        document.body.classList.add('page-leaving');
        setTimeout(function () { window.location.href = href; }, 280);
      }
    });
  }
}());
