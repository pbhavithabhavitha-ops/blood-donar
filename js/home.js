/**
 * BloodLink - Home Page Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeroSearch();
  initStatsCounter();
  initHeroMatchTicker();
  initQuickCompatibility();
});

/* --- Hero Search Redirection --- */
function initHeroSearch() {
  const form = document.getElementById('heroSearchForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const groupSelect = document.getElementById('heroBloodGroup');
    const locationInput = document.getElementById('heroLocation');

    const group = groupSelect ? groupSelect.value : '';
    const location = locationInput ? locationInput.value.trim() : '';

    const params = new URLSearchParams();
    if (group) params.set('group', group);
    if (location) params.set('location', location);

    window.location.href = `find-donors.html?${params.toString()}`;
  });

  const searchBtn = document.getElementById('heroSearchBtn');
  if (searchBtn) {
    searchBtn.addEventListener('click', (e) => {
      e.preventDefault();
      form.dispatchEvent(new Event('submit'));
    });
  }
}

/* --- Animated Stat Numbers --- */
function initStatsCounter() {
  const stats = [
    { elementId: 'stat-donors', target: 10450, suffix: '+' },
    { elementId: 'stat-saved', target: 5280, suffix: '+' },
    { elementId: 'stat-cities', target: 52, suffix: '+' }
  ];

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        stats.forEach(stat => {
          const el = document.getElementById(stat.elementId);
          if (!el) return;
          animateValue(el, 0, stat.target, 1200, stat.suffix);
        });
        obs.disconnect();
      }
    });
  }, { threshold: 0.2 });

  const statsSection = document.getElementById('stats-section');
  if (statsSection) {
    observer.observe(statsSection);
  }
}

function animateValue(obj, start, end, duration, suffix = '') {
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    const easeProgress = 1 - Math.pow(1 - progress, 3); // cubic ease out
    const val = Math.floor(easeProgress * (end - start) + start);
    
    if (end >= 1000) {
      const kVal = (val / 1000).toFixed(val % 1000 === 0 ? 0 : 1);
      obj.innerHTML = (progress === 1 ? (end >= 1000 ? Math.floor(end/1000) + 'k' : end) : kVal + 'k') + suffix;
    } else {
      obj.innerHTML = val + suffix;
    }

    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      if (end === 10450) obj.innerHTML = '10k+';
      if (end === 5280) obj.innerHTML = '5k+';
      if (end === 52) obj.innerHTML = '50+';
    }
  };
  window.requestAnimationFrame(step);
}

/* --- Floating Match Badge Cycling --- */
function initHeroMatchTicker() {
  const badgeType = document.getElementById('hero-match-type');
  const badgeDist = document.getElementById('hero-match-distance');
  if (!badgeType || !badgeDist) return;

  const matches = [
    { type: 'O+', dist: '2.4 miles away' },
    { type: 'A+', dist: '1.8 miles away' },
    { type: 'B+', dist: '3.1 miles away' },
    { type: 'O-', dist: '0.9 miles away' }
  ];
  let idx = 0;

  setInterval(() => {
    idx = (idx + 1) % matches.length;
    badgeType.style.opacity = '0';
    badgeDist.style.opacity = '0';
    
    setTimeout(() => {
      badgeType.textContent = matches[idx].type;
      badgeDist.textContent = matches[idx].dist;
      badgeType.style.opacity = '1';
      badgeDist.style.opacity = '1';
    }, 300);
  }, 4000);
}

/* --- Interactive Quick Compatibility Widget on Home --- */
function initQuickCompatibility() {
  const buttons = document.querySelectorAll('.compat-tab-btn');
  const giveContainer = document.getElementById('home-compat-give');
  const receiveContainer = document.getElementById('home-compat-receive');

  if (!buttons.length || !giveContainer || !receiveContainer) return;

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('bg-primary', 'text-on-primary', 'active-compat'));
      buttons.forEach(b => b.classList.add('bg-surface-container', 'text-on-surface'));
      
      btn.classList.remove('bg-surface-container', 'text-on-surface');
      btn.classList.add('bg-primary', 'text-on-primary', 'active-compat');

      const type = btn.getAttribute('data-type');
      const comp = window.BloodStore.getCompatibility(type);

      if (comp) {
        giveContainer.innerHTML = comp.canGiveTo.map(g => 
          `<span class="inline-flex items-center justify-center px-3 py-1 bg-red-50 text-primary border border-red-200 rounded-lg font-bold text-sm shadow-sm">${g}</span>`
        ).join('');

        receiveContainer.innerHTML = comp.canReceiveFrom.map(r => 
          `<span class="inline-flex items-center justify-center px-3 py-1 bg-blue-50 text-tertiary border border-blue-200 rounded-lg font-bold text-sm shadow-sm">${r}</span>`
        ).join('');
      }
    });
  });
}
