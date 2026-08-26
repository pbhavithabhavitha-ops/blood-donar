/**
 * BloodLink - Emergency Request Controller
 * Handles emergency broadcast form, interactive map pin, live requests feed, and emergency details modal.
 */

let selectedEmergency = null;

document.addEventListener('DOMContentLoaded', () => {
  initEmergencyForm();
  initMapPinning();
  renderLiveFeed();
  initEmergencyDetailsModal();
});

/* --- Emergency Form Submission --- */
function initEmergencyForm() {
  const form = document.getElementById('emergencyRequestForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const patientName = document.getElementById('patientName').value.trim();
    const bloodGroup = document.getElementById('bloodGroup').value;
    const units = document.getElementById('units').value;
    const hospitalName = document.getElementById('hospitalName').value.trim();
    const contactPerson = document.getElementById('contactPerson').value.trim();
    const phone = document.getElementById('phone').value.trim();
    
    // Urgency radio
    const urgencyEl = document.querySelector('input[name="urgency"]:checked');
    const urgency = urgencyEl ? urgencyEl.value : 'high';

    if (!patientName || !bloodGroup || !units || !hospitalName || !contactPerson || !phone) {
      window.showToast('Please complete all required fields.', 'error', 'Missing Information');
      return;
    }

    const requestData = {
      patientName,
      bloodGroup,
      units,
      hospitalName,
      hospitalLocation: `${hospitalName}, New York Metro Area`,
      contactPerson,
      phone,
      urgency,
      notes: `Urgent emergency broadcast dispatched for ${patientName}. Verified by BloodLink Rapid Dispatch.`
    };
    let newRequest;
    try {
      newRequest = await window.BloodLinkAPI.createRequest(requestData);
      window.showToast(`Emergency request for ${bloodGroup} (${units} units) broadcasted across network!`, 'urgent', 'Alert Broadcasted');
    } catch (error) {
      newRequest = window.BloodStore.saveEmergency(requestData);
      window.showToast(`API unavailable. Saved locally for now: ${error.message}`, 'info', 'Offline Mode');
    }

    renderLiveFeed();

    // Scroll right column on mobile or top of feed
    const feedContainer = document.getElementById('liveFeedContainer');
    if (feedContainer) {
      feedContainer.scrollTop = 0;
    }

    // Reset form nicely
    form.reset();
    document.querySelector('input[name="urgency"][value="high"]').checked = true;
  });

  // Listen for emergencies broadcasted across tabs
  window.addEventListener('bloodlink:emergency_broadcasted', () => {
    renderLiveFeed();
  });
}

/* --- Render Live Feed --- */
async function renderLiveFeed() {
  const container = document.getElementById('liveFeedContainer');
  if (!container) return;

  let emergencies;
  try {
    emergencies = await window.BloodLinkAPI.listRequests();
  } catch (error) {
    emergencies = window.BloodStore.getEmergencies();
  }
  window.BloodLinkDisplayedRequests = emergencies;

  container.innerHTML = emergencies.map(req => {
    const isUrgent = req.urgency === 'high';
    const isMedium = req.urgency === 'medium';
    const borderColor = isUrgent ? 'border-error' : (isMedium ? 'border-[#FF8C00]' : 'border-tertiary');
    const badgeColor = isUrgent ? 'bg-error text-on-error' : (isMedium ? 'bg-[#FF8C00] text-white' : 'bg-tertiary text-on-tertiary');
    const tagText = isUrgent ? 'Urgent' : (isMedium ? 'Medium' : 'Standard');

    return `
      <div class="bg-surface rounded-lg shadow-surface-1 p-md border-l-4 ${borderColor} flex flex-col gap-sm relative overflow-hidden group hover:shadow-surface-2 transition-all">
        <div class="absolute top-0 right-0 p-2">
          <span class="${badgeColor} font-label-sm px-2 py-1 rounded-sm text-[10px] uppercase tracking-wider font-bold">${tagText}</span>
        </div>
        
        <div class="flex items-start justify-between">
          <div class="flex flex-col">
            <span class="font-headline-lg text-[28px] leading-tight text-primary font-bold">${req.bloodGroup}</span>
            <span class="font-label-sm text-secondary">${req.units} Unit${req.units === 1 ? '' : 's'} Required</span>
          </div>
        </div>

        <div class="flex flex-col gap-xs mt-xs">
          <div class="flex items-center gap-xs text-on-surface-variant font-body-sm text-body-sm">
            <span class="material-symbols-outlined text-[16px] text-tertiary" style="font-variation-settings: 'FILL' 1;">local_hospital</span>
            ${req.hospitalName}
          </div>
          <div class="flex items-center gap-xs text-on-surface-variant font-body-sm text-body-sm">
            <span class="material-symbols-outlined text-[16px] text-tertiary">schedule</span>
            ${req.timeAgo || 'Recently posted'}
          </div>
        </div>

        <button class="mt-xs w-full bg-surface-variant hover:bg-tertiary hover:text-on-tertiary text-on-surface border border-outline-variant font-label-md py-sm rounded transition-colors" onclick="openEmergencyDetailsModal('${req.id}')">
          View Details
        </button>
      </div>
    `;
  }).join('');
}

/* --- Map Pinning Visual Interaction --- */
function initMapPinning() {
  const pinBtn = document.getElementById('pinLocationBtn');
  const mapOverlay = document.getElementById('mapVisualOverlay');
  const hospitalInput = document.getElementById('hospitalName');

  if (pinBtn && mapOverlay) {
    pinBtn.addEventListener('click', (e) => {
      e.preventDefault();
      
      const sampleClinics = [
        'City General Hospital - Main Trauma Unit',
        'St. Jude Medical Center - West Wing',
        'Mount Sinai Hospital - Blood Transfusion Unit',
        'New York-Presbyterian Hospital'
      ];
      const randomClinic = sampleClinics[Math.floor(Math.random() * sampleClinics.length)];

      if (hospitalInput) {
        hospitalInput.value = randomClinic;
        hospitalInput.classList.add('ring-2', 'ring-tertiary');
        setTimeout(() => hospitalInput.classList.remove('ring-2', 'ring-tertiary'), 1500);
      }

      window.showToast(`GPS pinned location: ${randomClinic}`, 'info', 'Location Tagged');
    });
  }
}

/* --- Emergency Details Modal --- */
window.openEmergencyDetailsModal = function(id) {
  const req = (window.BloodLinkDisplayedRequests || []).find(e => e.id === id) || window.BloodStore.getEmergencies().find(e => e.id === id);
  if (!req) return;
  selectedEmergency = req;

  const modalGroup = document.getElementById('modalEmgGroup');
  const modalUnits = document.getElementById('modalEmgUnits');
  const modalHospital = document.getElementById('modalEmgHospital');
  const modalLocation = document.getElementById('modalEmgLocation');
  const modalPatient = document.getElementById('modalEmgPatient');
  const modalContact = document.getElementById('modalEmgContact');
  const modalPhone = document.getElementById('modalEmgPhone');
  const modalUrgency = document.getElementById('modalEmgUrgency');
  const modalNotes = document.getElementById('modalEmgNotes');

  if (modalGroup) modalGroup.textContent = req.bloodGroup;
  if (modalUnits) modalUnits.textContent = `${req.units} Unit${req.units === 1 ? '' : 's'}`;
  if (modalHospital) modalHospital.textContent = req.hospitalName;
  if (modalLocation) modalLocation.textContent = req.hospitalLocation || 'New York Metro Area';
  if (modalPatient) modalPatient.textContent = req.patientName || 'Confidential';
  if (modalContact) modalContact.textContent = req.contactPerson;
  if (modalPhone) {
    modalPhone.textContent = req.phone;
    modalPhone.setAttribute('href', `tel:${req.phone}`);
  }
  if (modalUrgency) {
    modalUrgency.textContent = req.urgencyLabel || 'High (Immediate)';
    modalUrgency.className = `font-bold ${req.urgency === 'high' ? 'text-error' : 'text-[#FF8C00]'}`;
  }
  if (modalNotes) modalNotes.textContent = req.notes || 'Emergency verified by BloodLink rapid response.';

  window.openModal('emergencyDetailsModal');
};

function initEmergencyDetailsModal() {
  const dispatchBtn = document.getElementById('respondEmergencyBtn');
  if (dispatchBtn) {
    dispatchBtn.addEventListener('click', () => {
      if (!selectedEmergency) return;
      window.closeModal('emergencyDetailsModal');
      window.showToast(`Response dispatch logged for ${selectedEmergency.hospitalName}. Emergency coordinator has been notified!`, 'success', 'Response Confirmed');
    });
  }
}
