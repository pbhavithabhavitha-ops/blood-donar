/**
 * BloodLink Data Store & State Management
 * Provides initialized datasets, local storage persistence, and helper methods.
 */

const STORAGE_KEYS = {
  DONORS: 'bloodlink_donors_v1',
  EMERGENCIES: 'bloodlink_emergencies_v1',
  SETTINGS: 'bloodlink_settings_v1'
};

// Initial Seed Data for Donors
const INITIAL_DONORS = [
  {
    id: 'donor-1',
    name: 'John Doe',
    bloodGroup: 'A+',
    age: 29,
    gender: 'male',
    location: 'Brooklyn, NY',
    city: 'New York',
    distanceMiles: 2.5,
    available: true,
    statusText: 'Available Now',
    lastDonated: '3 months ago',
    lastDonationDate: '2024-05-12',
    phone: '+1 (555) 234-5678',
    email: 'john.doe@medmail.com',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAp8KXmTmKhofDCglkiFLr_y3yvxKcqqLuEl5kQTiIlx_fnBKurA1e3pClR1fjC_sbL2vqg9rmoYD77C8iLB1mZ9A9MxvgPPVqMjhkXv3AJ8UP2Ry0suHrhK72QlfRoPGX36ysx1ZiLkOi3eYnU8i4-fwQF7N5SdlmBIVynnWQMM6X9T7meCUX0hgfGX_9wCRpmeuSPrVMTvGNTNwKzLSKJrhyvDRG6RhmlxnGsuY3bhhp4MH5-LHl4',
    donationsCount: 8,
    badge: 'Gold Donor'
  },
  {
    id: 'donor-2',
    name: 'Sarah Smith',
    bloodGroup: 'A+',
    age: 34,
    gender: 'female',
    location: 'Queens, NY',
    city: 'New York',
    distanceMiles: 5.1,
    available: true,
    statusText: 'Available Now',
    lastDonated: '6 months ago',
    lastDonationDate: '2024-02-18',
    phone: '+1 (555) 876-5432',
    email: 'sarah.smith@medlife.org',
    avatar: '',
    donationsCount: 4,
    badge: 'Silver Donor'
  },
  {
    id: 'donor-3',
    name: 'Elena Rodriguez',
    bloodGroup: 'A+',
    age: 42,
    gender: 'female',
    location: 'Manhattan, NY',
    city: 'New York',
    distanceMiles: 8.0,
    available: false,
    statusText: 'Busy this week',
    lastDonated: 'First time donor',
    lastDonationDate: '',
    phone: '+1 (555) 345-6789',
    email: 'elena.rodriguez@healthnet.com',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD2N86GNiaKQwCfIbeO_Yc_AUhH8iP25R_0yDlH85kWwOYCLLfJObyEZOq7Ss11pw_SirAWrWHTY_uzjGPP2qI5rJHWCQxhwBWqR2wpwEwKENHtE272wFlTIbWXxyhoaRmiJVsW_Bkn0wgqXkhT_OHTS1h2UQfn6GcPlN4oTqeB9-NkKYNhFzg_7pFn_6wcntUZZi7v6QWvhoyaHEOS5pJKPP5EYZmBfqIvl29N12ZIpVEfk8x6kIlB',
    donationsCount: 1,
    badge: 'New Hero'
  },
  {
    id: 'donor-4',
    name: 'Marcus Chen',
    bloodGroup: 'O-',
    age: 31,
    gender: 'male',
    location: 'Downtown, NY',
    city: 'New York',
    distanceMiles: 1.8,
    available: true,
    statusText: 'Available Now',
    lastDonated: '4 months ago',
    lastDonationDate: '2024-04-10',
    phone: '+1 (555) 456-7890',
    email: 'marcus.chen@vitality.org',
    avatar: '',
    donationsCount: 12,
    badge: 'Universal Hero'
  },
  {
    id: 'donor-5',
    name: 'Dr. Aisha Patel',
    bloodGroup: 'O+',
    age: 38,
    gender: 'female',
    location: 'Midtown, NY',
    city: 'New York',
    distanceMiles: 3.2,
    available: true,
    statusText: 'Available Now',
    lastDonated: '2 months ago',
    lastDonationDate: '2024-06-01',
    phone: '+1 (555) 567-8901',
    email: 'aisha.patel@clinic.org',
    avatar: '',
    donationsCount: 15,
    badge: 'Champion Donor'
  },
  {
    id: 'donor-6',
    name: 'David Miller',
    bloodGroup: 'B+',
    age: 26,
    gender: 'male',
    location: 'Bronx, NY',
    city: 'New York',
    distanceMiles: 11.4,
    available: true,
    statusText: 'Available Now',
    lastDonated: '5 months ago',
    lastDonationDate: '2024-03-20',
    phone: '+1 (555) 678-9012',
    email: 'david.m@communitycare.com',
    avatar: '',
    donationsCount: 6,
    badge: 'Regular Donor'
  },
  {
    id: 'donor-7',
    name: 'Jessica Taylor',
    bloodGroup: 'AB-',
    age: 30,
    gender: 'female',
    location: 'Staten Island, NY',
    city: 'New York',
    distanceMiles: 14.2,
    available: false,
    statusText: 'Recovering (2 wks)',
    lastDonated: '1 month ago',
    lastDonationDate: '2024-07-15',
    phone: '+1 (555) 789-0123',
    email: 'jess.taylor@caremail.com',
    avatar: '',
    donationsCount: 5,
    badge: 'Rare Type Hero'
  },
  {
    id: 'donor-8',
    name: 'Robert Washington',
    bloodGroup: 'AB+',
    age: 45,
    gender: 'male',
    location: 'Harlem, NY',
    city: 'New York',
    distanceMiles: 6.7,
    available: true,
    statusText: 'Available Now',
    lastDonated: '3 months ago',
    lastDonationDate: '2024-05-02',
    phone: '+1 (555) 890-1234',
    email: 'robert.w@lifelink.net',
    avatar: '',
    donationsCount: 9,
    badge: 'Gold Donor'
  },
  {
    id: 'donor-9',
    name: 'Emily Davis',
    bloodGroup: 'B-',
    age: 27,
    gender: 'female',
    location: 'Jersey City, NJ',
    city: 'Jersey City',
    distanceMiles: 4.3,
    available: true,
    statusText: 'Available Now',
    lastDonated: '4 months ago',
    lastDonationDate: '2024-04-18',
    phone: '+1 (555) 901-2345',
    email: 'emily.davis@metrohealth.org',
    avatar: '',
    donationsCount: 7,
    badge: 'Silver Donor'
  }
];

// Initial Seed Data for Emergency Requests
const INITIAL_EMERGENCIES = [
  {
    id: 'emg-1',
    patientName: 'Liam Johnson',
    bloodGroup: 'O-',
    units: 3,
    hospitalName: 'City General Hospital',
    hospitalLocation: '124 Medical Plaza, East Wing, New York, NY',
    contactPerson: 'Nurse Jenkins',
    phone: '+1 (555) 911-0144',
    urgency: 'high',
    urgencyLabel: 'Urgent',
    timeAgo: '12 mins ago',
    timestamp: Date.now() - 12 * 60 * 1000,
    status: 'Active',
    notes: 'Emergency trauma surgery in progress. Critical immediate need.'
  },
  {
    id: 'emg-2',
    patientName: 'Sophia Williams',
    bloodGroup: 'A+',
    units: 1,
    hospitalName: 'Mercy Clinic North',
    hospitalLocation: '780 Compassion Way, Queens, NY',
    contactPerson: 'Dr. Raymond Vance',
    phone: '+1 (555) 911-0892',
    urgency: 'medium',
    urgencyLabel: 'Medium',
    timeAgo: '45 mins ago',
    timestamp: Date.now() - 45 * 60 * 1000,
    status: 'Active',
    notes: 'Scheduled transfusion required within 24 hours for acute anemia.'
  },
  {
    id: 'emg-3',
    patientName: 'Carlos Ramirez',
    bloodGroup: 'AB-',
    units: 4,
    hospitalName: 'St. Jude Medical Center',
    hospitalLocation: '450 Hope Boulevard, Manhattan, NY',
    contactPerson: 'Dr. Evelyn Martinez',
    phone: '+1 (555) 911-7721',
    urgency: 'high',
    urgencyLabel: 'Urgent',
    timeAgo: '1 hr ago',
    timestamp: Date.now() - 60 * 60 * 1000,
    status: 'Active',
    notes: 'Cardiac bypass operation requiring pre-matched blood reserve.'
  }
];

// Blood Compatibility Table
const BLOOD_COMPATIBILITY = {
  'A+': { canGiveTo: ['A+', 'AB+'], canReceiveFrom: ['A+', 'A-', 'O+', 'O-'] },
  'O+': { canGiveTo: ['O+', 'A+', 'B+', 'AB+'], canReceiveFrom: ['O+', 'O-'] },
  'B+': { canGiveTo: ['B+', 'AB+'], canReceiveFrom: ['B+', 'B-', 'O+', 'O-'] },
  'AB+': { canGiveTo: ['AB+'], canReceiveFrom: ['Everyone (Universal Recipient)'] },
  'A-': { canGiveTo: ['A+', 'A-', 'AB+', 'AB-'], canReceiveFrom: ['A-', 'O-'] },
  'O-': { canGiveTo: ['Everyone (Universal Donor)'], canReceiveFrom: ['O-'] },
  'B-': { canGiveTo: ['B+', 'B-', 'AB+', 'AB-'], canReceiveFrom: ['B-', 'O-'] },
  'AB-': { canGiveTo: ['AB+', 'AB-'], canReceiveFrom: ['AB-', 'A-', 'B-', 'O-'] }
};

class BloodLinkStore {
  constructor() {
    this.initStore();
  }

  initStore() {
    if (!localStorage.getItem(STORAGE_KEYS.DONORS)) {
      localStorage.setItem(STORAGE_KEYS.DONORS, JSON.stringify(INITIAL_DONORS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.EMERGENCIES)) {
      localStorage.setItem(STORAGE_KEYS.EMERGENCIES, JSON.stringify(INITIAL_EMERGENCIES));
    }
  }

  // --- Donors ---
  getDonors() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.DONORS);
      return data ? JSON.parse(data) : INITIAL_DONORS;
    } catch (e) {
      console.error('Error fetching donors:', e);
      return INITIAL_DONORS;
    }
  }

  saveDonor(donorData) {
    const donors = this.getDonors();
    const newDonor = {
      id: 'donor-' + Date.now(),
      name: donorData.name || donorData.fullName,
      bloodGroup: donorData.bloodGroup,
      age: parseInt(donorData.age, 10) || 28,
      gender: donorData.gender || 'unspecified',
      location: donorData.city || donorData.location || 'Local Area',
      city: donorData.city || 'Local Area',
      distanceMiles: (Math.random() * 4 + 0.8).toFixed(1),
      available: donorData.available !== undefined ? donorData.available : true,
      statusText: donorData.available ? 'Available Now' : 'Busy this week',
      lastDonated: donorData.lastDonation ? `Last on ${donorData.lastDonation}` : 'First time donor',
      lastDonationDate: donorData.lastDonation || '',
      phone: donorData.phone || '+1 (555) 000-0000',
      email: donorData.email || '',
      avatar: donorData.avatar || '',
      donationsCount: 1,
      badge: 'Registered Hero',
      registeredAt: Date.now()
    };
    donors.unshift(newDonor);
    localStorage.setItem(STORAGE_KEYS.DONORS, JSON.stringify(donors));
    window.dispatchEvent(new CustomEvent('bloodlink:donor_added', { detail: newDonor }));
    return newDonor;
  }

  // --- Emergency Requests ---
  getEmergencies() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.EMERGENCIES);
      return data ? JSON.parse(data) : INITIAL_EMERGENCIES;
    } catch (e) {
      console.error('Error fetching emergencies:', e);
      return INITIAL_EMERGENCIES;
    }
  }

  saveEmergency(emergencyData) {
    const emergencies = this.getEmergencies();
    const urgency = emergencyData.urgency || 'high';
    const urgencyLabel = urgency === 'high' ? 'Urgent' : (urgency === 'medium' ? 'Medium' : 'Low');

    const newRequest = {
      id: 'emg-' + Date.now(),
      patientName: emergencyData.patientName || 'Confidential Patient',
      bloodGroup: emergencyData.bloodGroup || 'O+',
      units: parseInt(emergencyData.units, 10) || 1,
      hospitalName: emergencyData.hospitalName || 'Emergency General Hospital',
      hospitalLocation: emergencyData.hospitalLocation || 'Pinned City Center Clinic',
      contactPerson: emergencyData.contactPerson || 'Emergency Coordinator',
      phone: emergencyData.phone || '+1 (555) 911-0000',
      urgency: urgency,
      urgencyLabel: urgencyLabel,
      timeAgo: 'Just now',
      timestamp: Date.now(),
      status: 'Active',
      notes: emergencyData.notes || 'Emergency verified by BloodLink rapid response network.'
    };

    emergencies.unshift(newRequest);
    localStorage.setItem(STORAGE_KEYS.EMERGENCIES, JSON.stringify(emergencies));
    window.dispatchEvent(new CustomEvent('bloodlink:emergency_broadcasted', { detail: newRequest }));
    return newRequest;
  }

  // Compatibility helper
  getCompatibility(bloodGroup) {
    return BLOOD_COMPATIBILITY[bloodGroup] || null;
  }
}

// Global instance
window.BloodStore = new BloodLinkStore();
