const API_BASE = import.meta.env.VITE_API_URL || '/api';

class ApiClient {
  getToken() {
    return localStorage.getItem('school_crm_token');
  }

  buildQuery(params = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, String(value));
      }
    });
    const qs = searchParams.toString();
    return qs ? `?${qs}` : '';
  }

  async request(endpoint, options = {}) {
    const token = this.getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    };

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 401 && endpoint !== '/auth/login') {
        localStorage.removeItem('school_crm_token');
        localStorage.removeItem('school_crm_user');
      }
      throw new Error(data.message || `Request failed (${response.status})`);
    }

    return data;
  }

  // Auth
  async login(credentials) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async getMe() {
    return this.request('/auth/me');
  }

  async updateProfile(data) {
    return this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async changePassword(data) {
    return this.request('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Dashboard
  async getDashboard() {
    return this.request('/dashboard');
  }

  // Classes & Divisions
  async getClasses() {
    return this.request('/classes');
  }

  async addClass(data) {
    return this.request('/classes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async addDivision(classId, data) {
    return this.request(`/classes/${classId}/divisions`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateDivision(id, data) {
    return this.request(`/classes/divisions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteDivision(id) {
    return this.request(`/classes/divisions/${id}`, {
      method: 'DELETE',
    });
  }

  // Students
  async getStudents(params = {}) {
    return this.request(`/students${this.buildQuery(params)}`);
  }

  async getStudent(id) {
    return this.request(`/students/${id}`);
  }

  async createStudent(data) {
    return this.request('/students', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateStudent(id, data) {
    return this.request(`/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteStudent(id) {
    return this.request(`/students/${id}`, {
      method: 'DELETE',
    });
  }

  // Attendance
  async getAttendanceSheet(params) {
    return this.request(`/attendance/sheet${this.buildQuery(params)}`);
  }

  async saveAttendance(data) {
    return this.request('/attendance/save', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getAttendanceHistory(params = {}) {
    return this.request(`/attendance/history${this.buildQuery(params)}`);
  }

  // Staff
  async getStaff(params = {}) {
    return this.request(`/staff${this.buildQuery(params)}`);
  }

  async getStaffById(id) {
    return this.request(`/staff/${id}`);
  }

  async createStaff(data) {
    return this.request('/staff', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateStaff(id, data) {
    return this.request(`/staff/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteStaff(id) {
    return this.request(`/staff/${id}`, {
      method: 'DELETE',
    });
  }

  // Salary
  async getSalaries(params = {}) {
    return this.request(`/salaries${this.buildQuery(params)}`);
  }

  async createSalary(data) {
    return this.request('/salaries', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateSalary(id, data) {
    return this.request(`/salaries/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteSalary(id) {
    return this.request(`/salaries/${id}`, {
      method: 'DELETE',
    });
  }

  // Finance (Income & Expense)
  async getIncomes(params = {}) {
    return this.request(`/finance/income${this.buildQuery(params)}`);
  }

  async createIncome(data) {
    return this.request('/finance/income', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteIncome(id) {
    return this.request(`/finance/income/${id}`, {
      method: 'DELETE',
    });
  }

  async getExpenses(params = {}) {
    return this.request(`/finance/expense${this.buildQuery(params)}`);
  }

  async createExpense(data) {
    return this.request('/finance/expense', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteExpense(id) {
    return this.request(`/finance/expense/${id}`, {
      method: 'DELETE',
    });
  }

  async getFinancialSummary() {
    return this.request('/finance/summary');
  }

  // Reports
  async getReport(type, params = {}) {
    return this.request(`/reports/${type}${this.buildQuery(params)}`);
  }

  // Settings & Uploads
  async getSettings() {
    return this.request('/settings');
  }

  async updateSettings(data) {
    return this.request('/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async uploadImage(image, folder = 'school_erp') {
    return this.request('/upload', {
      method: 'POST',
      body: JSON.stringify({ image, folder }),
    });
  }
}

export const api = new ApiClient();
export default api;
