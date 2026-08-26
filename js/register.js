/**
 * BloodLink - Donor Registration Controller
 * Handles form validation, local storage persistence, and animated success state.
 */

document.addEventListener('DOMContentLoaded', () => {
  initRegistrationForm();
});

function initRegistrationForm() {
  const form = document.getElementById('registrationForm');
  const successCard = document.getElementById('successMessage');
  const registeredDonorIdEl = document.getElementById('registeredDonorId');
  const registeredDonorNameEl = document.getElementById('registeredDonorName');
  const registeredDonorGroupEl = document.getElementById('registeredDonorGroup');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const fullName = document.getElementById('fullName').value.trim();
    const age = parseInt(document.getElementById('age').value, 10);
    const gender = document.getElementById('gender').value;
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const city = document.getElementById('city').value.trim();
    const bloodGroup = document.getElementById('bloodGroup').value;
    const lastDonation = document.getElementById('lastDonation').value;
    const available = document.getElementById('emergencyAvailability') ? document.getElementById('emergencyAvailability').checked : true;

    // Validation checks
    if (!fullName || !age || !phone || !city || !bloodGroup) {
      window.showToast('Please fill out all required fields marked with *.', 'error', 'Incomplete Form');
      return;
    }

    if (age < 18 || age > 65) {
      window.showToast('Donors must be between 18 and 65 years of age according to health guidelines.', 'error', 'Eligibility Requirement');
      return;
    }

    const donorData = {
      fullName,
      age,
      gender,
      phone,
      email,
      city,
      bloodGroup,
      lastDonation,
      available
    };
    let newDonor;
    try {
      newDonor = await window.BloodLinkAPI.createDonor(donorData);
    } catch (error) {
      newDonor = window.BloodStore.saveDonor(donorData);
      window.showToast(`API unavailable. Saved locally for now: ${error.message}`, 'info', 'Offline Mode');
    }

    // Populate Success Card
    if (registeredDonorIdEl) registeredDonorIdEl.textContent = `BL-${Math.floor(100000 + Math.random() * 900000)}`;
    if (registeredDonorNameEl) registeredDonorNameEl.textContent = fullName;
    if (registeredDonorGroupEl) registeredDonorGroupEl.textContent = bloodGroup;

    // Animate transition
    form.style.display = 'none';
    if (successCard) {
      successCard.classList.remove('hidden');
      successCard.classList.add('animate-fadeIn');
    }

    window.scrollTo({ top: 80, behavior: 'smooth' });
    window.showToast(`Welcome to BloodLink, ${fullName}! You are now a registered donor.`, 'success', '🎉 Registration Complete');
  });

  // Cancel Button
  const cancelBtn = document.getElementById('cancelRegistrationBtn');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      window.location.href = 'index.html';
    });
  }
}
