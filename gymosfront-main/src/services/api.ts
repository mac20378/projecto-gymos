const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

// Auth Service
export const authService = {
  async login(email: string, password: string) {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to login');
    }

    return response.json();
  },

  async register(name: string, email: string, password: string) {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to register');
    }

    return response.json();
  },
};

// Clients Service
export const clientsService = {
  async getAll(filters?: {
    search?: string;
    status?: string;
    riskLevel?: string;
    membershipType?: string;
  }) {
    const params = new URLSearchParams();
    if (filters?.search) params.set('search', filters.search);
    if (filters?.status) params.set('status', filters.status);
    if (filters?.riskLevel) params.set('riskLevel', filters.riskLevel);
    if (filters?.membershipType) params.set('membershipType', filters.membershipType);

    const response = await fetch(`${API_URL}/clients?${params}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) throw new Error('Failed to fetch clients');
    return response.json();
  },

  async getById(id: number) {
    const response = await fetch(`${API_URL}/clients/${id}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) throw new Error('Failed to fetch client');
    return response.json();
  },

  async create(data: any) {
    const response = await fetch(`${API_URL}/clients`, {
      method: 'POST',
      headers: {
        ...this.getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error('Failed to create client');
    return response.json();
  },

  async update(id: number, data: any) {
    const response = await fetch(`${API_URL}/clients/${id}`, {
      method: 'PATCH',
      headers: {
        ...this.getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error('Failed to update client');
    return response.json();
  },

  async delete(id: number) {
    const response = await fetch(`${API_URL}/clients/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) throw new Error('Failed to delete client');
    return response.json();
  },

  async recordCheckIn(id: number, data: { duration?: number; activities?: string[]; note?: string }) {
    const response = await fetch(`${API_URL}/clients/${id}/checkin`, {
      method: 'POST',
      headers: {
        ...this.getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error('Failed to record check-in');
    return response.json();
  },

  getAuthHeaders() {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  },
};

// Leads Service
export const leadsService = {
  async getAll(filters?: { status?: string; source?: string }) {
    const params = new URLSearchParams();
    if (filters?.status) params.set('status', filters.status);
    if (filters?.source) params.set('source', filters.source);

    const response = await fetch(`${API_URL}/leads?${params}`, {
      headers: clientsService.getAuthHeaders(),
    });

    if (!response.ok) throw new Error('Failed to fetch leads');
    return response.json();
  },

  async create(data: any) {
    const response = await fetch(`${API_URL}/leads`, {
      method: 'POST',
      headers: {
        ...clientsService.getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error('Failed to create lead');
    return response.json();
  },

  async update(id: number, data: any) {
    const response = await fetch(`${API_URL}/leads/${id}`, {
      method: 'PATCH',
      headers: {
        ...clientsService.getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error('Failed to update lead');
    return response.json();
  },

  async moveLead(id: number, status: string) {
    const response = await fetch(`${API_URL}/leads/${id}/status`, {
      method: 'PATCH',
      headers: {
        ...clientsService.getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) throw new Error('Failed to move lead');
    return response.json();
  },

  async delete(id: number) {
    const response = await fetch(`${API_URL}/leads/${id}`, {
      method: 'DELETE',
      headers: clientsService.getAuthHeaders(),
    });

    if (!response.ok) throw new Error('Failed to delete lead');
    return response.json();
  },
};

// Equipment Service
export const equipmentService = {
  async getAll(filters?: { category?: string; status?: string }) {
    const params = new URLSearchParams();
    if (filters?.category) params.set('category', filters.category);
    if (filters?.status) params.set('status', filters.status);

    const response = await fetch(`${API_URL}/equipment?${params}`, {
      headers: clientsService.getAuthHeaders(),
    });

    if (!response.ok) throw new Error('Failed to fetch equipment');
    return response.json();
  },

  async getById(id: number) {
    const response = await fetch(`${API_URL}/equipment/${id}`, {
      headers: clientsService.getAuthHeaders(),
    });

    if (!response.ok) throw new Error('Failed to fetch equipment');
    return response.json();
  },

  async create(data: any) {
    const response = await fetch(`${API_URL}/equipment`, {
      method: 'POST',
      headers: {
        ...clientsService.getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error('Failed to create equipment');
    return response.json();
  },

  async update(id: number, data: any) {
    const response = await fetch(`${API_URL}/equipment/${id}`, {
      method: 'PATCH',
      headers: {
        ...clientsService.getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error('Failed to update equipment');
    return response.json();
  },

  async delete(id: number) {
    const response = await fetch(`${API_URL}/equipment/${id}`, {
      method: 'DELETE',
      headers: clientsService.getAuthHeaders(),
    });

    if (!response.ok) throw new Error('Failed to delete equipment');
    return response.json();
  },

  async scheduleMaintenance(equipmentId: number, data: any) {
    const response = await fetch(`${API_URL}/equipment/${equipmentId}/maintenance`, {
      method: 'POST',
      headers: {
        ...clientsService.getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error('Failed to schedule maintenance');
    return response.json();
  },

  async completeMaintenance(equipmentId: number, maintenanceId: number, notes?: string) {
    const response = await fetch(
      `${API_URL}/equipment/${equipmentId}/maintenance/${maintenanceId}/complete`,
      {
        method: 'PATCH',
        headers: {
          ...clientsService.getAuthHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ notes }),
      }
    );

    if (!response.ok) throw new Error('Failed to complete maintenance');
    return response.json();
  },
};

// Dashboard Service
export const dashboardService = {
  async getMetrics() {
    const response = await fetch(`${API_URL}/dashboard/metrics`, {
      headers: clientsService.getAuthHeaders(),
    });

    if (!response.ok) throw new Error('Failed to fetch dashboard metrics');
    return response.json();
  },

  async getRetentionStatus() {
    const response = await fetch(`${API_URL}/retention/status`, {
      headers: clientsService.getAuthHeaders(),
    });

    if (!response.ok) throw new Error('Failed to fetch retention status');
    return response.json();
  },

  async getAlerts(filters?: { severity?: string; status?: string }) {
    const params = new URLSearchParams();
    if (filters?.severity) params.set('severity', filters.severity);
    if (filters?.status) params.set('status', filters.status);

    const response = await fetch(`${API_URL}/retention/alerts?${params}`, {
      headers: clientsService.getAuthHeaders(),
    });

    if (!response.ok) throw new Error('Failed to fetch alerts');
    return response.json();
  },
};
