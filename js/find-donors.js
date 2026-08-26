/**
 * BloodLink - Find Donors Controller
 * Handles multi-criteria search, live filtering, dynamic sorting, modals for Request Blood & Message.
 */

let activeFilters = {
  bloodGroups: [],
  location: '',
  maxDistance: 25,
  availableOnly: true,
  sortBy: 'Nearest'
};

let currentPage = 1;
const itemsPerPage = 6;
let selectedDonorForAction = null;

document.addEventListener('DOMContentLoaded', () => {
  initFilterFromURL();
  initFilterControls();
  initModals();
  renderDonors();
});

/* --- Initialize Filters from URL params --- */
function initFilterFromURL() {
  const params = new URLSearchParams(window.location.search);
  const group = params.get('group');
  const loc = params.get('location');

  if (group) {
    activeFilters.bloodGroups = [group];
    const groupCheckboxes = document.querySelectorAll('input[name="bloodGroupFilter"]');
    groupCheckboxes.forEach(cb => {
      cb.checked = (cb.value === group);
    });
  } else {
    // Default checked A+ or all
    const checked = Array.from(document.querySelectorAll('input[name="bloodGroupFilter"]:checked')).map(cb => cb.value);
    activeFilters.bloodGroups = checked.length ? checked : ['A+'];
  }

  if (loc) {
    activeFilters.location = loc;
    const locInput = document.getElementById('locationFilter');
    if (locInput) locInput.value = loc;
  }
}

/* --- Filter Event Listeners --- */
function initFilterControls() {
  // Blood group checkboxes
  const groupCheckboxes = document.querySelectorAll('input[name="bloodGroupFilter"]');
  groupCheckboxes.forEach(cb => {
    cb.addEventListener('change', () => {
      activeFilters.bloodGroups = Array.from(document.querySelectorAll('input[name="bloodGroupFilter"]:checked')).map(c => c.value);
      currentPage = 1;
      renderDonors();
    });
  });

  // Location input
  const locInput = document.getElementById('locationFilter');
  if (locInput) {
    locInput.addEventListener('input', (e) => {
      activeFilters.location = e.target.value.trim().toLowerCase();
      currentPage = 1;
      renderDonors();
    });
  }

  // Distance range slider
  const distSlider = document.getElementById('distanceSlider');
  const distLabel = document.getElementById('distanceValue');
  if (distSlider && distLabel) {
    distSlider.addEventListener('input', (e) => {
      activeFilters.maxDistance = parseFloat(e.target.value);
      distLabel.textContent = `${e.target.value} miles`;
      currentPage = 1;
      renderDonors();
    });
  }

  // Available toggle
  const availToggle = document.getElementById('availableNowToggle');
  if (availToggle) {
    availToggle.addEventListener('change', (e) => {
      activeFilters.availableOnly = e.target.checked;
      currentPage = 1;
      renderDonors();
    });
  }

  // Sort dropdown
  const sortSelect = document.getElementById('sort');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      activeFilters.sortBy = e.target.value;
      renderDonors();
    });
  }

  // Reset filters button
  const resetBtn = document.getElementById('resetFiltersBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      groupCheckboxes.forEach(cb => { cb.checked = (cb.value === 'A+'); });
      activeFilters.bloodGroups = ['A+'];

      if (locInput) {
        locInput.value = 'New York';
        activeFilters.location = 'new york';
      }

      if (distSlider && distLabel) {
        distSlider.value = 25;
        distLabel.textContent = '25 miles';
        activeFilters.maxDistance = 25;
      }

      if (availToggle) {
        availToggle.checked = true;
        activeFilters.availableOnly = true;
      }

      if (sortSelect) {
        sortSelect.value = 'Nearest';
        activeFilters.sortBy = 'Nearest';
      }

      currentPage = 1;
      renderDonors();
      window.showToast('Search filters have been reset.', 'info');
    });
  }

  // Listen for new donors added in other tabs/pages
  window.addEventListener('bloodlink:donor_added', () => {
    renderDonors();
  });
}

/* --- Render Donor Cards & Header --- */
async function renderDonors() {
  let allDonors;
  try {
    allDonors = await window.BloodLinkAPI.searchDonors(activeFilters);
  } catch (error) {
    allDonors = window.BloodStore.getDonors();
  }
  window.BloodLinkDisplayedDonors = allDonors;

  // Filter logic
  let filtered = allDonors.filter(donor => {
    // Blood group match
    if (activeFilters.bloodGroups.length > 0) {
      if (!activeFilters.bloodGroups.includes(donor.bloodGroup)) return false;
    }

    // Location match
    if (activeFilters.location) {
      const locMatch = donor.location.toLowerCase().includes(activeFilters.location) ||
                       donor.city.toLowerCase().includes(activeFilters.location);
      if (!locMatch) return false;
    }

    // Distance match
    if (donor.distanceMiles > activeFilters.maxDistance) {
      return false;
    }

    // Available now match
    if (activeFilters.availableOnly && !donor.available) {
      return false;
    }

    return true;
  });

  // Sort logic
  if (activeFilters.sortBy === 'Nearest') {
    filtered.sort((a, b) => a.distanceMiles - b.distanceMiles);
  } else if (activeFilters.sortBy === 'Recently Donated') {
    filtered.sort((a, b) => (b.registeredAt || 0) - (a.registeredAt || 0));
  } else if (activeFilters.sortBy === 'Highly Rated') {
    filtered.sort((a, b) => (b.donationsCount || 0) - (a.donationsCount || 0));
  }

  // Update Header Summary
  const countHeadline = document.getElementById('resultsHeadline');
  const countSubtext = document.getElementById('resultsSubtext');
  
  if (countHeadline) {
    countHeadline.textContent = `Found ${filtered.length} Donor${filtered.length === 1 ? '' : 's'}`;
  }
  if (countSubtext) {
    const locText = activeFilters.location ? `in ${capitalize(activeFilters.location)}` : 'nearby';
    const groupText = activeFilters.bloodGroups.length > 0 ? activeFilters.bloodGroups.join(', ') : 'any blood type';
    countSubtext.innerHTML = `${locText} matching <span class="font-bold text-primary">${groupText}</span>`;
  }

  // Pagination Slice
  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  if (currentPage > totalPages) currentPage = totalPages;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedDonors = filtered.slice(startIndex, startIndex + itemsPerPage);

  const container = document.getElementById('donorGridContainer');
  const emptyState = document.getElementById('emptyStateContainer');
  const paginationContainer = document.getElementById('paginationContainer');

  if (!container) return;

  if (filtered.length === 0) {
    container.innerHTML = '';
    container.classList.add('hidden');
    if (emptyState) emptyState.classList.remove('hidden');
    if (paginationContainer) paginationContainer.classList.add('hidden');
    return;
  }

  if (emptyState) emptyState.classList.add('hidden');
  container.classList.remove('hidden');
  if (paginationContainer) paginationContainer.classList.remove('hidden');

  // Render cards
  container.innerHTML = paginatedDonors.map(donor => `
    <article class="bg-white rounded-xl p-md shadow-surface-1 border border-surface-variant hover:border-outline-variant transition-all hover:shadow-surface-2 flex flex-col h-full group relative overflow-hidden card-hover-effect">
      <div class="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-primary-fixed to-transparent opacity-20 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform"></div>
      
      <!-- Top info -->
      <div class="flex justify-between items-start mb-4">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 bg-surface-container-high rounded-full overflow-hidden flex-shrink-0 border-2 border-white shadow-sm flex items-center justify-center text-secondary font-headline-md">
            ${donor.avatar ? `<img alt="${donor.name}" class="w-full h-full object-cover" src="${donor.avatar}" />` : `<span class="material-symbols-outlined text-secondary">person</span>`}
          </div>
          <div>
            <h3 class="font-label-md text-label-md text-on-surface font-semibold">${donor.name}</h3>
            <div class="flex items-center gap-1 mt-0.5">
              <div class="w-2 h-2 rounded-full ${donor.available ? 'bg-green-500' : 'bg-gray-400'}"></div>
              <span class="font-label-sm text-label-sm text-secondary">${donor.statusText}</span>
            </div>
          </div>
        </div>
        <div class="bg-primary-fixed text-on-primary-fixed-variant font-headline-md text-headline-md font-bold px-3 py-1 rounded-lg border border-outline-variant shadow-sm flex items-center justify-center">
          ${donor.bloodGroup}
        </div>
      </div>

      <!-- Details -->
      <div class="space-y-2 mb-6 flex-grow">
        <div class="flex items-start gap-2 text-secondary">
          <span class="material-symbols-outlined text-[18px] mt-0.5 text-tertiary">location_on</span>
          <span class="font-body-sm text-body-sm">${donor.location} <span class="text-tertiary-fixed-dim mx-1">•</span> ${donor.distanceMiles} miles</span>
        </div>
        <div class="flex items-start gap-2 text-secondary">
          <span class="material-symbols-outlined text-[18px] mt-0.5 text-tertiary">history</span>
          <span class="font-body-sm text-body-sm">${donor.lastDonated}</span>
        </div>
      </div>

      <!-- Action Button -->
      ${donor.available ? `
        <button class="w-full mt-auto bg-primary text-on-primary font-label-md text-label-md py-2.5 rounded-lg hover:bg-primary-container transition-colors shadow-sm flex items-center justify-center gap-2" onclick="openRequestModal('${donor.id}')">
          <span class="material-symbols-outlined text-[18px]" style="font-variation-settings: 'FILL' 1;">favorite</span>
          Request Blood
        </button>
      ` : `
        <button class="w-full mt-auto bg-surface-container text-secondary font-label-md text-label-md py-2.5 rounded-lg border border-surface-variant hover:bg-surface-variant transition-colors flex items-center justify-center gap-2" onclick="openMessageModal('${donor.id}')">
          <span class="material-symbols-outlined text-[18px]">mail</span>
          Message Donor
        </button>
      `}
    </article>
  `).join('');

  renderPagination(totalPages);
}

/* --- Render Pagination Controls --- */
function renderPagination(totalPages) {
  const container = document.getElementById('paginationContainer');
  if (!container) return;

  if (totalPages <= 1) {
    container.innerHTML = '';
    return;
  }

  let html = `
    <button class="p-2 text-secondary hover:text-primary transition-colors disabled:opacity-40" ${currentPage === 1 ? 'disabled' : ''} onclick="goToPage(${currentPage - 1})">
      <span class="material-symbols-outlined">chevron_left</span>
    </button>
  `;

  for (let i = 1; i <= totalPages; i++) {
    if (i === currentPage) {
      html += `<button class="w-8 h-8 rounded-full bg-primary text-on-primary font-label-md flex items-center justify-center">${i}</button>`;
    } else {
      html += `<button class="w-8 h-8 rounded-full text-secondary hover:bg-surface-container-high font-label-md flex items-center justify-center transition-colors" onclick="goToPage(${i})">${i}</button>`;
    }
  }

  html += `
    <button class="p-2 text-secondary hover:text-primary transition-colors disabled:opacity-40" ${currentPage === totalPages ? 'disabled' : ''} onclick="goToPage(${currentPage + 1})">
      <span class="material-symbols-outlined">chevron_right</span>
    </button>
  `;

  container.innerHTML = html;
}

window.goToPage = function(page) {
  currentPage = page;
  renderDonors();
  window.scrollTo({ top: 180, behavior: 'smooth' });
};

/* --- Modals for Request Blood & Message Donor --- */
window.openRequestModal = function(donorId) {
  const donor = (window.BloodLinkDisplayedDonors || []).find(d => d.id === donorId) || window.BloodStore.getDonors().find(d => d.id === donorId);
  if (!donor) return;
  selectedDonorForAction = donor;

  const targetName = document.getElementById('reqModalDonorName');
  const targetGroup = document.getElementById('reqModalDonorGroup');
  const targetDist = document.getElementById('reqModalDonorDist');

  if (targetName) targetName.textContent = donor.name;
  if (targetGroup) targetGroup.textContent = donor.bloodGroup;
  if (targetDist) targetDist.textContent = `${donor.location} (${donor.distanceMiles} miles away)`;

  window.openModal('requestBloodModal');
};

window.openMessageModal = function(donorId) {
  const donor = (window.BloodLinkDisplayedDonors || []).find(d => d.id === donorId) || window.BloodStore.getDonors().find(d => d.id === donorId);
  if (!donor) return;
  selectedDonorForAction = donor;

  const targetName = document.getElementById('msgModalDonorName');
  if (targetName) targetName.textContent = donor.name;

  window.openModal('messageDonorModal');
};

function initModals() {
  // Request Blood Form Submit
  const reqForm = document.getElementById('requestBloodForm');
  if (reqForm) {
    reqForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const hospital = document.getElementById('reqHospital').value;
      const units = document.getElementById('reqUnits').value;

      window.closeModal('requestBloodModal');
      window.showToast(`Blood request sent to ${selectedDonorForAction.name} for ${units} unit(s) at ${hospital}!`, 'success', 'Request Dispatched');
      reqForm.reset();
    });
  }

  // Message Donor Form Submit
  const msgForm = document.getElementById('messageDonorForm');
  if (msgForm) {
    msgForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = document.getElementById('msgContent').value;

      window.closeModal('messageDonorModal');
      window.showToast(`Message sent directly to ${selectedDonorForAction.name}. They will respond promptly.`, 'info', 'Message Sent');
      msgForm.reset();
    });
  }
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
