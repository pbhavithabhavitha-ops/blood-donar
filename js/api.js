/* BloodLink API client. Set window.BLOODLINK_API_URL before this script to override the default. */
(function () {
  const baseUrl = (window.BLOODLINK_API_URL || (window.location.origin + '/api/v1')).replace(/\/$/, '');
  const tokenKey = 'bloodlink_auth_token';

  async function request(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const token = localStorage.getItem(tokenKey);
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(`${baseUrl}${path}`, { ...options, headers });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.message || 'The BloodLink API is unavailable');
    return payload;
  }

  function normalizeDonor(donor) {
    return { 
        ...donor, 
        id: donor._id || donor.id, 
        name: donor.fullName || donor.name, 
        city: donor.city || donor.location, 
        available: donor.isAvailable, 
        distanceMiles: 0, 
        statusText: donor.isAvailable ? 'Available' : 'Unavailable', 
        lastDonationDate: donor.lastDonationDate || '', 
        lastDonated: donor.lastDonationDate ? `Last on ${donor.lastDonationDate.slice(0, 10)}` : 'First time donor', 
        registeredAt: donor.createdAt ? new Date(donor.createdAt).getTime() : Date.now(), 
        donationsCount: 1, 
        badge: 'Registered Hero' 
    };
  }

  function normalizeRequest(item) {
    return { 
        ...item, 
        id: item._id || item.id, 
        units: item.unitsRequired || item.units, 
        hospitalLocation: item.location, 
        contactPerson: item.contactName, 
        phone: item.contactPhone, 
        urgency: item.emergencyLevel === 'high' || item.emergencyLevel === 'critical' ? 'high' : item.emergencyLevel === 'medium' ? 'medium' : 'low', 
        timeAgo: 'Recently posted', 
        notes: item.description || '' 
    };
  }

  window.BloodLinkAPI = {
    request,
    async createDonor(data) { 
        const response = await request('/donors', { 
            method: 'POST', 
            body: JSON.stringify({ 
                fullName: data.fullName, 
                age: data.age, 
                gender: data.gender, 
                phone: data.phone, 
                email: data.email, 
                location: data.city, // generic location 
                city: data.city, // mapping frontend city to backend city
                bloodGroup: data.bloodGroup, 
                lastDonationDate: data.lastDonation || undefined, 
                isAvailable: data.available 
            }) 
        }); 
        return normalizeDonor(response.data); 
    },
    async searchDonors(filters) {
      const groups = filters.bloodGroups || [];
      const queries = groups.length ? groups : [null];
      
      const responses = await Promise.all(queries.map(group => { 
          const params = new URLSearchParams(); 
          if (group) params.set('bloodGroup', group); 
          if (filters.location) params.set('city', filters.location); 
          if (filters.availableOnly) params.set('available', 'true'); 
          return request(`/donors?${params}`); 
      }));
      
      // Combine and deduplicate
      return [...new Map(responses.flatMap(response => response.data).map(donor => [donor._id || donor.id, normalizeDonor(donor)])).values()];
    },
    async createRequest(data) { 
        const response = await request('/blood-requests', { 
            method: 'POST', 
            body: JSON.stringify({ 
                patientName: data.patientName, 
                bloodGroup: data.bloodGroup, 
                unitsRequired: data.units, 
                hospitalName: data.hospitalName, 
                location: data.hospitalLocation, 
                city: data.hospitalLocation, // Basic mapping since frontend just has one field
                contactName: data.contactPerson, 
                contactPhone: data.phone, 
                requiredDate: new Date().toISOString(), 
                emergencyLevel: data.urgency === 'high' ? 'critical' : data.urgency === 'medium' ? 'high' : 'medium', 
                status: 'active'
            }) 
        }); 
        return response.data; 
    },
    async listRequests() { 
        const response = await request('/blood-requests?status=active&limit=100'); 
        return response.data.map(normalizeRequest); 
    }
  };
}());
