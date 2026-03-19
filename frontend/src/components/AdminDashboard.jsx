/**
 * AdminDashboard.jsx
 * HydroElite Coaching - Admin Dashboard
 * 
 * A comprehensive admin dashboard for managing:
 * - Swimming Sessions (CRUD)
 * - Galas/Competitions (CRUD)
 * - Products/Gear (CRUD with image uploads)
 * 
 * Built with React 19, Tailwind CSS
 */

import { useState, useEffect, useCallback } from 'react';

// ============================================
// API CONFIGURATION
// ============================================
const API_BASE_URL = 'http://localhost:5000/api';

// ============================================
// CUSTOM HOOKS
// ============================================

const useAuth = () => {
  const [token, setToken] = useState(localStorage.getItem('hydroelite_token'));
  const [admin, setAdmin] = useState(null);
  // If token exists in storage, assume authenticated - actual validation happens on API calls
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('hydroelite_token'));
  const [isLoading, setIsLoading] = useState(false);

  const login = async (username, password) => {
    try {
      console.log('[Login] Attempting login...');
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();
      console.log('[Login] Response:', response.status, data);

      if (response.ok) {
        console.log('[Login] Success, saving token');
        localStorage.setItem('hydroelite_token', data.access_token);
        setToken(data.access_token);
        setAdmin(data.admin);
        setIsAuthenticated(true);
        console.log('[Login] State updated, isAuthenticated=true');
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Login failed' };
      }
    } catch (error) {
      console.error('[Login] Error:', error);
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const logout = () => {
    localStorage.removeItem('hydroelite_token');
    setToken(null);
    setAdmin(null);
    setIsAuthenticated(false);
  };

  const fetchWithAuth = async (endpoint, options = {}) => {
    // Always read fresh token from localStorage
    const currentToken = localStorage.getItem('hydroelite_token');
    
    if (!currentToken) {
      console.error('[API] No token available');
      throw new Error('No authentication token. Please login again.');
    }

    const headers = {
      ...options.headers,
      'Authorization': `Bearer ${currentToken}`,
    };

    // Don't set Content-Type for FormData (browser sets it with boundary)
    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    console.log(`[API] ${options.method || 'GET'} ${endpoint}`, { hasToken: !!currentToken, tokenPreview: currentToken.substring(0, 20) + '...' });

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    console.log(`[API] Response:`, response.status);

    // Logout on 401 or 422 (invalid token)
    if (response.status === 401 || response.status === 422) {
      console.error('[API] Auth failed:', response.status);
      logout();
      throw new Error('Session expired or invalid. Please login again.');
    }

    return response;
  };

  return { token, admin, isAuthenticated, isLoading, login, logout, fetchWithAuth };
};

// ============================================
// UI COMPONENTS
// ============================================

const Button = ({ children, onClick, variant = 'primary', type = 'button', className = '', disabled = false }) => {
  const baseClasses = 'px-4 py-2 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-cyan-600 hover:bg-cyan-700 text-white focus:ring-cyan-500',
    secondary: 'bg-slate-600 hover:bg-slate-700 text-white focus:ring-slate-500',
    danger: 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500',
    success: 'bg-emerald-600 hover:bg-emerald-700 text-white focus:ring-emerald-500',
    outline: 'border-2 border-cyan-600 text-cyan-600 hover:bg-cyan-50 focus:ring-cyan-500',
    ghost: 'text-slate-600 hover:bg-slate-100 focus:ring-slate-500',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

const Input = ({ label, type = 'text', value, onChange, placeholder, required = false, className = '', ...props }) => (
  <div className={`mb-4 ${className}`}>
    {label && (
      <label className="block text-sm font-medium text-slate-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
    )}
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
      style={{ color: '#1e293b' }}
      {...props}
    />
  </div>
);

const TextArea = ({ label, value, onChange, placeholder, required = false, rows = 3, className = '' }) => (
  <div className={`mb-4 ${className}`}>
    {label && (
      <label className="block text-sm font-medium text-slate-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
    )}
    <textarea
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      rows={rows}
      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all resize-none"
      style={{ color: '#1e293b' }}
    />
  </div>
);

const Select = ({ label, value, onChange, options, required = false, className = '' }) => (
  <div className={`mb-4 ${className}`}>
    {label && (
      <label className="block text-sm font-medium text-slate-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
    )}
    <select
      value={value}
      onChange={onChange}
      required={required}
      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
      style={{ color: '#1e293b' }}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </div>
);

const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden ${className}`}>
    {children}
  </div>
);

const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  if (!isOpen) return null;

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
        style={{ zIndex: 100 }}
        onClick={onClose} 
      />
      
      {/* Modal Container */}
      <div className="flex min-h-screen items-center justify-center p-4">
        {/* Modal Content */}
        <div 
          className={`relative w-full ${sizes[size]} bg-white rounded-2xl shadow-2xl overflow-hidden`}
          style={{ zIndex: 101 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white">
            <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
            <button 
              onClick={onClose} 
              className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-lg hover:bg-slate-100"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          {/* Body */}
          <div className="px-6 py-4 bg-white max-h-[70vh] overflow-y-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

const Tabs = ({ tabs, activeTab, onChange }) => (
  <div className="border-b border-slate-200">
    <nav className="flex space-x-8">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
            activeTab === tab.id
              ? 'border-cyan-500 text-cyan-600'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
          }`}
        >
          <span className="flex items-center gap-2">
            {tab.icon}
            {tab.label}
          </span>
        </button>
      ))}
    </nav>
  </div>
);

const Badge = ({ children, variant = 'default' }) => {
  const variants = {
    default: 'bg-slate-100 text-slate-700',
    success: 'bg-emerald-100 text-emerald-700',
    warning: 'bg-amber-100 text-amber-700',
    danger: 'bg-red-100 text-red-700',
    info: 'bg-cyan-100 text-cyan-700',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  );
};

const LoadingSpinner = () => (
  <div className="flex items-center justify-center py-12">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600" />
  </div>
);

const EmptyState = ({ icon, title, description, action }) => (
  <div className="text-center py-12">
    <div className="mx-auto h-16 w-16 text-slate-300 mb-4">{icon}</div>
    <h3 className="text-lg font-medium text-slate-900 mb-1">{title}</h3>
    <p className="text-slate-500 mb-4">{description}</p>
    {action}
  </div>
);

// ============================================
// LOGIN COMPONENT
// ============================================

const LoginForm = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const result = await onLogin(username, password);
    
    if (!result.success) {
      setError(result.error);
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 via-blue-50 to-slate-100">
      <div className="w-full max-w-md p-8">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="mx-auto h-16 w-16 bg-cyan-100 rounded-full flex items-center justify-center mb-4">
              <svg className="h-8 w-8 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Login</h1>
            <p className="text-slate-500 mt-1">HydroElite Coaching Dashboard</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <Input
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              required
            />

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />

            <Button type="submit" className="w-full mt-2" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
          
          {/* Debug: Show stored token */}
          <div className="mt-4 p-3 bg-slate-100 rounded text-xs">
            <p className="font-medium text-slate-600">Debug Info:</p>
            <p className="text-slate-500 break-all">
              Token: {localStorage.getItem('hydroelite_token') ? localStorage.getItem('hydroelite_token').substring(0, 30) + '...' : 'None'}
            </p>
            <button 
              onClick={() => { localStorage.clear(); window.location.reload(); }}
              className="mt-2 text-red-500 hover:text-red-700 underline"
            >
              Clear Token & Reload
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================
// SESSION MANAGEMENT
// ============================================

const SessionForm = ({ session, onSubmit, onCancel }) => {
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  
  const [formData, setFormData] = useState({
    name: session?.name || '',
    level: session?.level || 'Beginner',
    description: session?.description || '',
    price: session?.price || '',
    duration_minutes: session?.duration_minutes || 60,
    max_participants: session?.max_participants || 10,
    selectedDays: session?.schedule ? parseScheduleDays(session.schedule) : [],
    startTime: session?.schedule ? parseScheduleTime(session.schedule, 'start') : '08:00',
    endTime: session?.schedule ? parseScheduleTime(session.schedule, 'end') : '09:00',
    is_active: session?.is_active ?? true,
  });

  // Parse days from schedule string like "Mon, Wed, Fri 6:00 AM - 7:30 AM"
  function parseScheduleDays(schedule) {
    if (!schedule) return [];
    const dayMap = {
      'mon': 'Monday', 'tue': 'Tuesday', 'wed': 'Wednesday', 'thu': 'Thursday',
      'fri': 'Friday', 'sat': 'Saturday', 'sun': 'Sunday'
    };
    const parts = schedule.split(' ');
    const days = [];
    for (const part of parts) {
      const clean = part.toLowerCase().replace(/[^a-z]/g, '');
      if (dayMap[clean]) days.push(dayMap[clean]);
    }
    return days;
  }

  // Parse time from schedule string
  function parseScheduleTime(schedule, which) {
    if (!schedule) return which === 'start' ? '08:00' : '09:00';
    const match = schedule.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/gi);
    if (!match || match.length < 2) return which === 'start' ? '08:00' : '09:00';
    const time = which === 'start' ? match[0] : match[1];
    // Convert to 24h format
    const [_, h, m, period] = time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    let hour = parseInt(h);
    if (period.toUpperCase() === 'PM' && hour !== 12) hour += 12;
    if (period.toUpperCase() === 'AM' && hour === 12) hour = 0;
    return `${hour.toString().padStart(2, '0')}:${m}`;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Build schedule string from selected days and times
    const daysAbbr = formData.selectedDays.map(d => d.slice(0, 3)).join(', ');
    const formatTime = (time) => {
      const [h, m] = time.split(':');
      const hour = parseInt(h);
      const period = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
      return `${displayHour}:${m} ${period}`;
    };
    const scheduleText = `${daysAbbr} ${formatTime(formData.startTime)} - ${formatTime(formData.endTime)}`;
    
    onSubmit({
      name: formData.name,
      level: formData.level,
      description: formData.description,
      price: parseFloat(formData.price),
      duration_minutes: parseInt(formData.duration_minutes),
      max_participants: parseInt(formData.max_participants),
      schedule: scheduleText,
      is_active: formData.is_active,
    });
  };

  const levels = [
    { value: 'Beginner', label: 'Beginner' },
    { value: 'Intermediate', label: 'Intermediate' },
    { value: 'Advanced', label: 'Advanced' },
    { value: 'Elite', label: 'Elite' },
    { value: 'Adult Learn to Swim', label: 'Adult Learn to Swim' },
  ];

  const toggleDay = (day) => {
    setFormData(prev => ({
      ...prev,
      selectedDays: prev.selectedDays.includes(day)
        ? prev.selectedDays.filter(d => d !== day)
        : [...prev.selectedDays, day]
    }));
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Session Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., Morning Elite Training"
          required
        />

        <Select
          label="Level"
          value={formData.level}
          onChange={(e) => setFormData({ ...formData, level: e.target.value })}
          options={levels}
          required
        />

        <Input
          label="Price (KES)"
          type="number"
          value={formData.price}
          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
          placeholder="e.g., 1500"
          required
        />

        <Input
          label="Duration (minutes)"
          type="number"
          value={formData.duration_minutes}
          onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
          placeholder="e.g., 60"
          required
        />

        <Input
          label="Max Participants"
          type="number"
          value={formData.max_participants}
          onChange={(e) => setFormData({ ...formData, max_participants: e.target.value })}
          placeholder="e.g., 10"
          required
        />

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-2">Schedule Days</label>
          <div className="flex flex-wrap gap-2 mb-3">
            {daysOfWeek.map(day => (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  formData.selectedDays.includes(day)
                    ? 'bg-cyan-500 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-2 grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Start Time</label>
            <input
              type="time"
              value={formData.startTime}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">End Time</label>
            <input
              type="time"
              value={formData.endTime}
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              required
            />
          </div>
        </div>
      </div>

      <TextArea
        label="Description"
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        placeholder="Describe what swimmers will learn in this session..."
        rows={4}
      />

      <div className="flex items-center gap-2 mb-4">
        <input
          type="checkbox"
          id="is_active"
          checked={formData.is_active}
          onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
          className="h-4 w-4 text-cyan-600 focus:ring-cyan-500 border-slate-300 rounded"
        />
        <label htmlFor="is_active" className="text-sm text-slate-700">
          Active (visible to customers)
        </label>
      </div>

      <div className="flex justify-end gap-3 mt-6">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          {session ? 'Update Session' : 'Create Session'}
        </Button>
      </div>
    </form>
  );
};

const SessionsTab = ({ fetchWithAuth }) => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);

  const fetchSessions = useCallback(async () => {
    try {
      const response = await fetchWithAuth('/sessions/all');
      const data = await response.json();
      setSessions(data?.sessions || []);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    } finally {
      setLoading(false);
    }
  }, [fetchWithAuth]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleCreate = async (formData) => {
    try {
      console.log('[Create Session] Sending:', formData);
      const response = await fetchWithAuth('/sessions', {
        method: 'POST',
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      console.log('[Create Session] Response:', response.status, data);

      if (response.ok) {
        setIsModalOpen(false);
        fetchSessions();
      } else {
        alert(data.error || data.details || `Failed to create session (${response.status})`);
      }
    } catch (error) {
      console.error('[Create Session] Error:', error);
      alert('Network error: ' + error.message);
    }
  };

  const handleUpdate = async (formData) => {
    try {
      const response = await fetchWithAuth(`/sessions/${editingSession.id}`, {
        method: 'PUT',
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setIsModalOpen(false);
        setEditingSession(null);
        fetchSessions();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to update session');
      }
    } catch (error) {
      alert('Network error. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this session?')) return;

    try {
      const response = await fetchWithAuth(`/sessions/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchSessions();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to delete session');
      }
    } catch (error) {
      alert('Network error. Please try again.');
    }
  };

  const openCreateModal = () => {
    setEditingSession(null);
    setIsModalOpen(true);
  };

  const openEditModal = (session) => {
    setEditingSession(session);
    setIsModalOpen(true);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Swimming Sessions</h2>
          <p className="text-slate-500 text-sm">Manage your swimming classes and training sessions</p>
        </div>
        <Button onClick={openCreateModal}>
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Session
        </Button>
      </div>

      {sessions.length === 0 ? (
        <EmptyState
          icon={
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          title="No sessions yet"
          description="Get started by creating your first swimming session."
          action={<Button onClick={openCreateModal}>Create Session</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {sessions.map((session) => (
            <Card key={session.id} className="hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{session.name}</h3>
                    <Badge variant={session.is_active ? 'success' : 'default'}>
                      {session.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-cyan-600">KES {session.price.toLocaleString()}</p>
                    <p className="text-sm text-slate-500">{session.duration_minutes} mins</p>
                  </div>
                </div>

                <div className="space-y-2 text-sm text-slate-600 mb-4">
                  <p className="flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {session.level}
                  </p>
                  <p className="flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {session.schedule}
                  </p>
                  <p className="flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    Max {session.max_participants} swimmers
                  </p>
                </div>

                {session.description && (
                  <p className="text-sm text-slate-600 mb-4 line-clamp-2">{session.description}</p>
                )}

                <div className="flex gap-2 pt-4 border-t border-slate-100">
                  <Button variant="outline" onClick={() => openEditModal(session)} className="flex-1">
                    Edit
                  </Button>
                  <Button variant="danger" onClick={() => handleDelete(session.id)} className="flex-1">
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingSession(null);
        }}
        title={editingSession ? 'Edit Session' : 'Create New Session'}
        size="lg"
      >
        <SessionForm
          session={editingSession}
          onSubmit={editingSession ? handleUpdate : handleCreate}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingSession(null);
          }}
        />
      </Modal>
    </div>
  );
};

// ============================================
// GALA MANAGEMENT
// ============================================

const GalaForm = ({ gala, onSubmit, onCancel }) => {
  // Parse existing time if editing
  const parseExistingTime = (timeStr, type) => {
    if (!timeStr) return type === 'start' ? '08:00' : '17:00';
    const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/gi);
    if (!match || match.length < 2) return type === 'start' ? '08:00' : '17:00';
    const time = match[type === 'start' ? 0 : 1];
    const [_, h, m, period] = time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    let hour = parseInt(h);
    if (period.toUpperCase() === 'PM' && hour !== 12) hour += 12;
    if (period.toUpperCase() === 'AM' && hour === 12) hour = 0;
    return `${hour.toString().padStart(2, '0')}:${m}`;
  };

  const [formData, setFormData] = useState({
    name: gala?.name || '',
    description: gala?.description || '',
    date: gala?.date || '',
    startTime: gala?.time ? parseExistingTime(gala.time, 'start') : '08:00',
    endTime: gala?.time ? parseExistingTime(gala.time, 'end') : '17:00',
    venue: gala?.venue || '',
    google_maps_link: gala?.google_maps_link || '',
    entry_fee: gala?.entry_fee || 0,
    registration_deadline: gala?.registration_deadline || '',
    is_active: gala?.is_active ?? true,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Format time as "8:00 AM - 5:00 PM"
    const formatTime = (time) => {
      const [h, m] = time.split(':');
      const hour = parseInt(h);
      const period = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
      return `${displayHour}:${m} ${period}`;
    };
    
    const timeString = `${formatTime(formData.startTime)} - ${formatTime(formData.endTime)}`;
    
    onSubmit({
      name: formData.name,
      description: formData.description,
      date: formData.date,
      time: timeString,
      venue: formData.venue,
      google_maps_link: formData.google_maps_link,
      entry_fee: parseFloat(formData.entry_fee) || 0,
      registration_deadline: formData.registration_deadline,
      is_active: formData.is_active,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Gala Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., Nairobi Open Swimming Championship"
          required
        />

        <Input
          label="Venue"
          value={formData.venue}
          onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
          placeholder="e.g., Kasarani Aquatic Stadium"
          required
        />

        <Input
          label="Date"
          type="date"
          value={formData.date}
          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          required
        />

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Start Time</label>
            <input
              type="time"
              value={formData.startTime}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">End Time</label>
            <input
              type="time"
              value={formData.endTime}
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>

        <Input
          label="Entry Fee (KES)"
          type="number"
          value={formData.entry_fee}
          onChange={(e) => setFormData({ ...formData, entry_fee: e.target.value })}
          placeholder="e.g., 500"
        />

        <Input
          label="Registration Deadline"
          type="date"
          value={formData.registration_deadline}
          onChange={(e) => setFormData({ ...formData, registration_deadline: e.target.value })}
        />
      </div>

      <Input
        label="Google Maps Link"
        type="url"
        value={formData.google_maps_link}
        onChange={(e) => setFormData({ ...formData, google_maps_link: e.target.value })}
        placeholder="https://maps.google.com/..."
        className="mt-4"
      />

      <TextArea
        label="Description"
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        placeholder="Describe the gala, categories, prizes, rules..."
        rows={4}
      />

      <div className="flex items-center gap-2 mb-4">
        <input
          type="checkbox"
          id="gala_is_active"
          checked={formData.is_active}
          onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
          className="h-4 w-4 text-cyan-600 focus:ring-cyan-500 border-slate-300 rounded"
        />
        <label htmlFor="gala_is_active" className="text-sm text-slate-700">
          Active (visible to customers)
        </label>
      </div>

      <div className="flex justify-end gap-3 mt-6">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          {gala ? 'Update Gala' : 'Create Gala'}
        </Button>
      </div>
    </form>
  );
};

const GalasTab = ({ fetchWithAuth }) => {
  const [galas, setGalas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGala, setEditingGala] = useState(null);

  const fetchGalas = useCallback(async () => {
    try {
      const response = await fetchWithAuth('/galas/all');
      const data = await response.json();
      setGalas(data?.galas || []);
    } catch (error) {
      console.error('Error fetching galas:', error);
    } finally {
      setLoading(false);
    }
  }, [fetchWithAuth]);

  useEffect(() => {
    fetchGalas();
  }, [fetchGalas]);

  const handleCreate = async (formData) => {
    try {
      console.log('[Create Gala] Sending:', formData);
      const response = await fetchWithAuth('/galas', {
        method: 'POST',
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      console.log('[Create Gala] Response:', response.status, data);

      if (response.ok) {
        setIsModalOpen(false);
        fetchGalas();
      } else {
        alert(data.error || data.details || `Failed to create gala (${response.status})`);
      }
    } catch (error) {
      console.error('[Create Gala] Error:', error);
      alert('Network error: ' + error.message);
    }
  };

  const handleUpdate = async (formData) => {
    try {
      const response = await fetchWithAuth(`/galas/${editingGala.id}`, {
        method: 'PUT',
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setIsModalOpen(false);
        setEditingGala(null);
        fetchGalas();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to update gala');
      }
    } catch (error) {
      alert('Network error. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this gala?')) return;

    try {
      const response = await fetchWithAuth(`/galas/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchGalas();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to delete gala');
      }
    } catch (error) {
      alert('Network error. Please try again.');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'TBD';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-KE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  };

  const isUpcoming = (dateString) => {
    if (!dateString) return false;
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date >= today;
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Swimming Galas & Competitions</h2>
          <p className="text-slate-500 text-sm">Manage upcoming swimming competitions and events</p>
        </div>
        <Button onClick={() => { setEditingGala(null); setIsModalOpen(true); }}>
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Gala
        </Button>
      </div>

      {galas.length === 0 ? (
        <EmptyState
          icon={
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          }
          title="No galas yet"
          description="Get started by creating your first swimming competition."
          action={<Button onClick={() => { setEditingGala(null); setIsModalOpen(true); }}>Create Gala</Button>}
        />
      ) : (
        <div className="space-y-4">
          {galas.map((gala) => (
            <Card key={gala.id} className="hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-slate-900">{gala.name}</h3>
                      {isUpcoming(gala.date) ? (
                        <Badge variant="info">Upcoming</Badge>
                      ) : (
                        <Badge variant="default">Past</Badge>
                      )}
                      {!gala.is_active && <Badge variant="danger">Hidden</Badge>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-600">
                      <p className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {formatDate(gala.date)}
                      </p>
                      <p className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {gala.venue}
                      </p>
                      {gala.time && (
                        <p className="flex items-center gap-2">
                          <svg className="w-4 h-4 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {gala.time}
                        </p>
                      )}
                      {gala.entry_fee > 0 && (
                        <p className="flex items-center gap-2">
                          <svg className="w-4 h-4 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Entry: KES {gala.entry_fee.toLocaleString()}
                        </p>
                      )}
                    </div>

                    {gala.description && (
                      <p className="text-sm text-slate-600 mt-3 line-clamp-2">{gala.description}</p>
                    )}

                    {gala.google_maps_link && (
                      <a
                        href={gala.google_maps_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-cyan-600 hover:text-cyan-700 mt-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        View on Google Maps
                      </a>
                    )}
                  </div>

                  <div className="flex md:flex-col gap-2">
                    <Button variant="outline" onClick={() => { setEditingGala(gala); setIsModalOpen(true); }}>
                      Edit
                    </Button>
                    <Button variant="danger" onClick={() => handleDelete(gala.id)}>
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingGala(null);
        }}
        title={editingGala ? 'Edit Gala' : 'Create New Gala'}
        size="lg"
      >
        <GalaForm
          gala={editingGala}
          onSubmit={editingGala ? handleUpdate : handleCreate}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingGala(null);
          }}
        />
      </Modal>
    </div>
  );
};

// ============================================
// PRODUCT MANAGEMENT
// ============================================

const ProductForm = ({ product, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || '',
    category: product?.category || 'General',
    stock_quantity: product?.stock_quantity || 0,
    image_url: product?.image_url || '',
    is_available: product?.is_available ?? true,
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(product?.image_url || null);

  const categories = [
    { value: 'General', label: 'General' },
    { value: 'Goggles', label: 'Goggles' },
    { value: 'Swim Caps', label: 'Swim Caps' },
    { value: 'Swim Suits', label: 'Swim Suits' },
    { value: 'Training Aids', label: 'Training Aids' },
    { value: 'Fins', label: 'Fins' },
    { value: 'Kickboards', label: 'Kickboards' },
    { value: 'Pull Buoys', label: 'Pull Buoys' },
    { value: 'Bags', label: 'Bags' },
    { value: 'Accessories', label: 'Accessories' },
  ];

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('description', formData.description);
    submitData.append('price', formData.price);
    submitData.append('category', formData.category);
    submitData.append('stock_quantity', formData.stock_quantity);
    submitData.append('is_available', formData.is_available);
    if (imageFile) {
      submitData.append('image', imageFile);
    } else if (formData.image_url) {
      submitData.append('image_url', formData.image_url);
    }
    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Product Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., Speedo Vanquisher 2.0 Goggles"
          required
        />

        <Select
          label="Category"
          value={formData.category}
          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          options={categories}
          required
        />

        <Input
          label="Price (KES)"
          type="number"
          value={formData.price}
          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
          placeholder="e.g., 2500"
          required
        />

        <Input
          label="Stock Quantity"
          type="number"
          value={formData.stock_quantity}
          onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
          placeholder="e.g., 10"
        />
      </div>

      <TextArea
        label="Description"
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        placeholder="Describe the product, features, sizing..."
        rows={3}
      />

      <div className="mb-4">
        <label className="block text-sm font-medium text-slate-700 mb-1">Product Image</label>
        <div className="flex items-center gap-4">
          {imagePreview && (
            <div className="relative w-24 h-24 rounded-lg overflow-hidden border border-slate-200">
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => {
                  setImagePreview(null);
                  setImageFile(null);
                  setFormData({ ...formData, image_url: '' });
                }}
                className="absolute top-0 right-0 p-1 bg-red-500 text-white rounded-bl-lg"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}
          <div className="flex-1">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-cyan-50 file:text-cyan-700 hover:file:bg-cyan-100"
            />
            <p className="text-xs text-slate-500 mt-1">Max 5MB. Recommended: 800x800px</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <input
          type="checkbox"
          id="product_is_available"
          checked={formData.is_available}
          onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
          className="h-4 w-4 text-cyan-600 focus:ring-cyan-500 border-slate-300 rounded"
        />
        <label htmlFor="product_is_available" className="text-sm text-slate-700">
          Available for purchase
        </label>
      </div>

      <div className="flex justify-end gap-3 mt-6">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          {product ? 'Update Product' : 'Create Product'}
        </Button>
      </div>
    </form>
  );
};

const ProductsTab = ({ fetchWithAuth }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const fetchProducts = useCallback(async () => {
    try {
      const response = await fetchWithAuth('/products/all');
      const data = await response.json();
      setProducts(data?.products || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  }, [fetchWithAuth]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleCreate = async (formData) => {
    try {
      console.log('[Create Product] Sending...');
      const response = await fetchWithAuth('/products', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      console.log('[Create Product] Response:', response.status, data);

      if (response.ok) {
        setIsModalOpen(false);
        fetchProducts();
      } else {
        alert(data.error || data.details || `Failed to create product (${response.status})`);
      }
    } catch (error) {
      console.error('[Create Product] Error:', error);
      alert('Network error: ' + error.message);
    }
  };

  const handleUpdate = async (formData) => {
    try {
      const response = await fetchWithAuth(`/products/${editingProduct.id}`, {
        method: 'PUT',
        body: formData,
      });

      if (response.ok) {
        setIsModalOpen(false);
        setEditingProduct(null);
        fetchProducts();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to update product');
      }
    } catch (error) {
      alert('Network error. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const response = await fetchWithAuth(`/products/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchProducts();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to delete product');
      }
    } catch (error) {
      alert('Network error. Please try again.');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Swim Gear & Products</h2>
          <p className="text-slate-500 text-sm">Manage swim equipment and gear for sale</p>
        </div>
        <Button onClick={() => { setEditingProduct(null); setIsModalOpen(true); }}>
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Product
        </Button>
      </div>

      {products.length === 0 ? (
        <EmptyState
          icon={
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          }
          title="No products yet"
          description="Get started by adding your first swim gear product."
          action={<Button onClick={() => { setEditingProduct(null); setIsModalOpen(true); }}>Add Product</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <Card key={product.id} className="hover:shadow-md transition-shadow overflow-hidden">
              <div className="aspect-square bg-slate-100 relative">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
                {!product.is_available && (
                  <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center">
                    <span className="bg-slate-900 text-white px-3 py-1 rounded-full text-sm font-medium">
                      Unavailable
                    </span>
                  </div>
                )}
                {product.stock_quantity <= 0 && (
                  <div className="absolute top-2 right-2">
                    <Badge variant="danger">Out of Stock</Badge>
                  </div>
                )}
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-xs text-cyan-600 font-medium uppercase tracking-wide">{product.category}</p>
                    <h3 className="font-semibold text-slate-900 line-clamp-1" title={product.name}>
                      {product.name}
                    </h3>
                  </div>
                </div>

                <p className="text-2xl font-bold text-slate-900 mb-2">
                  KES {product.price.toLocaleString()}
                </p>

                {product.description && (
                  <p className="text-sm text-slate-500 line-clamp-2 mb-3">{product.description}</p>
                )}

                <p className="text-xs text-slate-400 mb-4">
                  Stock: {product.stock_quantity} units
                </p>

                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => { setEditingProduct(product); setIsModalOpen(true); }} className="flex-1 text-sm">
                    Edit
                  </Button>
                  <Button variant="danger" onClick={() => handleDelete(product.id)} className="flex-1 text-sm">
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProduct(null);
        }}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
        size="lg"
      >
        <ProductForm
          product={editingProduct}
          onSubmit={editingProduct ? handleUpdate : handleCreate}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingProduct(null);
          }}
        />
      </Modal>
    </div>
  );
};

// ============================================
// DASHBOARD STATS
// ============================================

const DashboardStats = ({ fetchWithAuth }) => {
  const [stats, setStats] = useState({ sessions: 0, galas: 0, products: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [sessionsRes, galasRes, productsRes] = await Promise.all([
          fetchWithAuth('/sessions/all'),
          fetchWithAuth('/galas/all'),
          fetchWithAuth('/products/all'),
        ]);

        const [sessions, galas, products] = await Promise.all([
          sessionsRes.json(),
          galasRes.json(),
          productsRes.json(),
        ]);

        setStats({
          sessions: sessions?.sessions?.length || 0,
          galas: galas?.galas?.length || 0,
          products: products?.products?.length || 0,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [fetchWithAuth]);

  const statCards = [
    {
      label: 'Active Sessions',
      value: stats.sessions,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'cyan',
    },
    {
      label: 'Upcoming Galas',
      value: stats.galas,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
      ),
      color: 'amber',
    },
    {
      label: 'Products in Store',
      value: stats.products,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      ),
      color: 'emerald',
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="p-6">
            <div className="animate-pulse flex items-center space-x-4">
              <div className="h-12 w-12 bg-slate-200 rounded-lg" />
              <div className="flex-1">
                <div className="h-4 bg-slate-200 rounded w-24 mb-2" />
                <div className="h-8 bg-slate-200 rounded w-12" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {statCards.map((stat) => (
        <Card key={stat.label} className="p-6">
          <div className="flex items-center">
            <div className={`p-3 rounded-lg bg-${stat.color}-100 text-${stat.color}-600`}>
              {stat.icon}
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

// ============================================
// MAIN DASHBOARD COMPONENT
// ============================================

const AdminDashboard = () => {
  const { isAuthenticated, isLoading, login, logout, fetchWithAuth, admin } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  const tabs = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ),
    },
    {
      id: 'sessions',
      label: 'Sessions',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      id: 'galas',
      label: 'Galas',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
      ),
    },
    {
      id: 'products',
      label: 'Products',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      ),
    },
  ];

  // Show loading while validating token - prevents dashboard flash
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-cyan-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginForm onLogin={login} />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">HydroElite</h1>
                <p className="text-xs text-slate-500">Admin Dashboard</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {admin && (
                <span className="text-sm text-slate-600 hidden sm:block">
                  Welcome, <span className="font-medium">{admin.username}</span>
                </span>
              )}
              <Button variant="ghost" onClick={logout}>
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <div>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900">Dashboard Overview</h2>
              <p className="text-slate-500">Welcome back! Here's what's happening with your coaching business.</p>
            </div>
            <DashboardStats fetchWithAuth={fetchWithAuth} />
            
            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="p-6">
                <h3 className="font-semibold text-slate-900 mb-2">Quick Actions</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => setActiveTab('sessions')}
                    className="w-full text-left px-4 py-2 rounded-lg hover:bg-slate-50 text-sm text-slate-600 flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Create New Session
                  </button>
                  <button
                    onClick={() => setActiveTab('galas')}
                    className="w-full text-left px-4 py-2 rounded-lg hover:bg-slate-50 text-sm text-slate-600 flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add New Gala
                  </button>
                  <button
                    onClick={() => setActiveTab('products')}
                    className="w-full text-left px-4 py-2 rounded-lg hover:bg-slate-50 text-sm text-slate-600 flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add New Product
                  </button>
                </div>
              </Card>

              <Card className="p-6 md:col-span-2">
                <h3 className="font-semibold text-slate-900 mb-4">Getting Started</h3>
                <div className="space-y-4 text-sm text-slate-600">
                  <p>
                    <strong className="text-slate-900">1. Sessions:</strong> Create swimming classes with different 
                    levels (Beginner, Intermediate, Advanced). Each session can have its own price, schedule, and capacity.
                  </p>
                  <p>
                    <strong className="text-slate-900">2. Galas:</strong> Add upcoming swimming competitions and events. 
                    Include venue details and Google Maps links for easy navigation.
                  </p>
                  <p>
                    <strong className="text-slate-900">3. Products:</strong> Upload swim gear photos to Cloudinary and 
                    manage your store inventory. Customers can inquire via WhatsApp.
                  </p>
                  <p className="text-cyan-600">
                    💡 Tip: All customer actions generate WhatsApp pre-filled messages for seamless communication!
                  </p>
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'sessions' && <SessionsTab fetchWithAuth={fetchWithAuth} />}
        {activeTab === 'galas' && <GalasTab fetchWithAuth={fetchWithAuth} />}
        {activeTab === 'products' && <ProductsTab fetchWithAuth={fetchWithAuth} />}
      </main>
    </div>
  );
};

export default AdminDashboard;
