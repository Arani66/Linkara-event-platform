const API_BASE_URL = 'http://localhost:5001/api';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Create headers with auth token
const getAuthHeaders = () => {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

// Event Card API
export const eventCardAPI = {
  // Get all events
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/event-cards`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to fetch events');
    }
    return response.json();
  },

  // Get single event
  getById: async (id: number) => {
    const response = await fetch(`${API_BASE_URL}/event-cards/${id}`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to fetch event');
    }
    return response.json();
  },

  // Create event
  create: async (eventData: {
    title: string;
    description?: string;
    category?: string;
    location?: string;
    event_date?: string;
    event_time?: string;
    image_url?: string;
    club_name?: string;
  }) => {
    const response = await fetch(`${API_BASE_URL}/event-cards`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(eventData),
    });
    if (!response.ok) {
      throw new Error('Failed to create event');
    }
    return response.json();
  },

  // Update event
  update: async (
    id: number,
    eventData: {
      title: string;
      description?: string;
      category?: string;
      location?: string;
      event_date?: string;
      event_time?: string;
      image_url?: string;
      club_name?: string;
    }
  ) => {
    const response = await fetch(`${API_BASE_URL}/event-cards/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(eventData),
    });
    if (!response.ok) {
      throw new Error('Failed to update event');
    }
    return response.json();
  },

  // Delete event
  delete: async (id: number) => {
    const response = await fetch(`${API_BASE_URL}/event-cards/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to delete event');
    }
    return response.json();
  },

  // Hide event
  hide: async (id: number) => {
    const response = await fetch(`${API_BASE_URL}/event-cards/${id}/hide`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to hide event');
    }
    return response.json();
  },

  // Unhide event
  unhide: async (id: number) => {
    const response = await fetch(`${API_BASE_URL}/event-cards/${id}/unhide`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      throw new Error('Failed to unhide event');
    }
    return response.json();
  },
};

// Auth API
export const authAPI = {
  signup: async (data: {
    email: string;
    password: string;
    first_name?: string;
    role?: string;
    company_name?: string;
    club_name?: string;
    proof_of_community?: string;
    psychographic?: unknown;
    interests?: unknown;
  }) => {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Signup failed');
    }
    return response.json();
  },

  signin: async (data: { email: string; password: string }) => {
    const response = await fetch(`${API_BASE_URL}/auth/signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Signin failed');
    }
    return response.json();
  },
};
