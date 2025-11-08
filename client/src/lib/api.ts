export interface LoginCredentials {
  email: string;
  password: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  basicSalary: number;
  hra: number;
  otherEarnings: number;
  annualLeave: number;
  sickLeave: number;
}

export interface Attendance {
  id: string;
  userId: string;
  date: string;
  inTime: string;
  outTime?: string | null;
  status: string;
}

export interface Leave {
  id: string;
  userId: string;
  type: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
}

export interface Payrun {
  id: string;
  month: string;
  generatedBy: string;
  totalPayroll: number;
  items: Array<{
    userId: string;
    gross: number;
    deductions: number;
    net: number;
  }>;
}

export interface Settings {
  id: string;
  pfPercent: string;
  professionalTax: number;
}

async function apiRequest(url: string, options?: RequestInit) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    credentials: 'include',
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(error.error || 'Request failed');
  }

  return res.json();
}

export const api = {
  // Auth
  login: async (credentials: LoginCredentials) => {
    return apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  getCurrentUser: async () => {
    return apiRequest('/api/auth/me');
  },

  logout: async () => {
    return apiRequest('/api/auth/logout', {
      method: 'POST',
    });
  },

  // Users
  getAllUsers: async () => {
    return apiRequest('/api/users');
  },

  getUserDirectory: async () => {
    return apiRequest('/api/users/directory');
  },

  createUser: async (userData: any) => {
    return apiRequest('/api/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  updateUser: async (id: string, data: any) => {
    return apiRequest(`/api/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  updateUserLeaves: async (id: string, data: { annualLeave?: number; sickLeave?: number }) => {
    return apiRequest(`/api/users/${id}/leaves`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  deleteUser: async (id: string) => {
    return apiRequest(`/api/users/${id}`, {
      method: 'DELETE',
    });
  },

  // Attendance
  getAttendance: async () => {
    return apiRequest('/api/attendance');
  },

  clockIn: async () => {
    return apiRequest('/api/attendance/clock-in', {
      method: 'POST',
    });
  },

  clockOut: async () => {
    return apiRequest('/api/attendance/clock-out', {
      method: 'POST',
    });
  },

  // Leaves
  getLeaves: async () => {
    return apiRequest('/api/leaves');
  },

  applyLeave: async (leaveData: any) => {
    return apiRequest('/api/leaves', {
      method: 'POST',
      body: JSON.stringify(leaveData),
    });
  },

  updateLeaveStatus: async (id: string, status: string) => {
    return apiRequest(`/api/leaves/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  // Payruns
  getPayruns: async () => {
    return apiRequest('/api/payruns');
  },
  
  getUserPayruns: async () => {
    return apiRequest('/api/payruns/me');
  },

  generatePayrun: async (month: string) => {
    return apiRequest('/api/payruns', {
      method: 'POST',
      body: JSON.stringify({ month }),
    });
  },

  // Settings
  getSettings: async () => {
    return apiRequest('/api/settings');
  },

  updateSettings: async (data: any) => {
    return apiRequest('/api/settings', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },
};
