/**
 * BloodLink Global Application Controller
 * Handles navigation, mobile drawer, toast system, modals, and compatibility calculations.
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initToastContainer();
  initGlobalModals();
  initLiveTicker();
});

/* --- Navigation & Active State --- */
function initNavigation() {
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll('header nav a, nav a');

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href === '#') return;

    // Compare base names
    const isCurrent = currentPath.endsWith(href) || 
      (href === 'index.html' && (currentPath.endsWith('/') || currentPath.endsWith('index.html') || currentPath === ''));

    if (isCurrent) {
      link.classList.add('text-primary', 'font-bold', 'border-b-2', 'border-primary', 'pb-1');
      link.classList.remove('text-secondary');
    }
  });

  // Mobile menu drawer toggle
  const mobileMenuBtns = document.querySelectorAll('.mobile-menu-btn, button:has(span.material-symbols-outlined:contains("menu"))');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const closeDrawerBtn = document.getElementById('close-drawer-btn');

  if (mobileDrawer) {
    document.querySelectorAll('[data-toggle="mobile-menu"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        mobileDrawer.classList.toggle('hidden');
      });
    });

    if (closeDrawerBtn) {
      closeDrawerBtn.addEventListener('click', () => {
        mobileDrawer.classList.add('hidden');
      });
    }
  }

  // Bind global "Donate Now" buttons
  document.querySelectorAll('[data-action="donate-now"], .donate-now-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal('donateModal');
    });
  });

  // Bind Compatibility Matrix CTA
  document.querySelectorAll('[data-action="check-compatibility"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal('compatibilityModal');
    });
  });
}

/* --- Toast Notification Engine --- */
function initToastContainer() {
  if (!document.getElementById('toast-container')) {
    const container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
}

window.showToast = function(message, type = 'info', title = '') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  let icon = 'info';
  let defaultTitle = 'BloodLink Notification';
  if (type === 'success') {
    icon = 'check_circle';
    defaultTitle = 'Success';
  } else if (type === 'error') {
    icon = 'error';
    defaultTitle = 'Notice';
  } else if (type === 'urgent') {
    icon = 'emergency';
    defaultTitle = 'Emergency Broadcast';
  }

  toast.innerHTML = `
    <span class="material-symbols-outlined text-[24px] ${type === 'success' ? 'text-green-600' : (type === 'error' ? 'text-primary' : 'text-tertiary')}" style="font-variation-settings: 'FILL' 1;">${icon}</span>
    <div class="flex-1">
      <div class="font-bold text-[14px] text-on-surface">${title || defaultTitle}</div>
      <div class="text-[13px] text-on-surface-variant">${message}</div>
    </div>
    <button class="text-secondary hover:text-on-surface text-sm" onclick="this.parentElement.remove()">
      <span class="material-symbols-outlined text-[18px]">close</span>
    </button>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(60px)';
    setTimeout(() => toast.remove(), 300);
  }, 4500);
};

/* --- Global Modal Helper --- */
window.openModal = function(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
};

window.closeModal = function(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
};

function initGlobalModals() {
  // Close modals on clicking backdrop
  document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        backdrop.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  });

  // Close modals on buttons with data-close-modal
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal-backdrop');
      if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  });

  // Escape key closes modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop.active').forEach(modal => {
        modal.classList.remove('active');
      });
      document.body.style.overflow = '';
    }
  });

  // Compatibility selector in modal
  const compSelect = document.getElementById('calcBloodType');
  if (compSelect) {
    compSelect.addEventListener('change', (e) => {
      const type = e.target.value;
      const comp = window.BloodStore.getCompatibility(type);
      const giveEl = document.getElementById('calcGiveList');
      const receiveEl = document.getElementById('calcReceiveList');
      
      if (comp && giveEl && receiveEl) {
        giveEl.innerHTML = comp.canGiveTo.map(g => `<span class="inline-block px-2.5 py-1 bg-red-50 text-primary border border-red-200 rounded-md font-bold text-xs mr-1.5 mb-1.5">${g}</span>`).join('');
        receiveEl.innerHTML = comp.canReceiveFrom.map(r => `<span class="inline-block px-2.5 py-1 bg-blue-50 text-tertiary border border-blue-200 rounded-md font-bold text-xs mr-1.5 mb-1.5">${r}</span>`).join('');
      }
    });
  }
}

/* --- Live Broadcast Listener --- */
function initLiveTicker() {
  window.addEventListener('bloodlink:emergency_broadcasted', (e) => {
    const req = e.detail;
    showToast(`Urgent request for ${req.bloodGroup} at ${req.hospitalName}`, 'error', '🚨 Emergency Alert');
  });

  window.addEventListener('bloodlink:donor_added', (e) => {
    const donor = e.detail;
    showToast(`${donor.name} registered as a blood donor (${donor.bloodGroup})!`, 'success', '❤️ New Donor Hero');
  });
}
