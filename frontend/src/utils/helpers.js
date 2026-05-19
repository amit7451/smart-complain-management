// ─── Constants ─────────────────────────────────────────────────────────────
export const CATEGORIES = ['Water', 'Electricity', 'Roads', 'Sanitation', 'Noise', 'Safety', 'Other'];

export const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

export const CATEGORY_ICONS = {
  Water: '💧',
  Electricity: '⚡',
  Roads: '🛣️',
  Sanitation: '🗑️',
  Noise: '🔊',
  Safety: '🛡️',
  Other: '📋',
};

// ─── String Helpers ─────────────────────────────────────────────────────────
export const truncate = (str, max = 50) => {
  if (!str) return '';
  return str.length > max ? str.slice(0, max) + '…' : str;
};

// ─── Date Helpers ───────────────────────────────────────────────────────────
export const formatDate = (date) => {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
};

export const formatDateTime = (date) => {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
};

// ─── Error Helpers ──────────────────────────────────────────────────────────
export const getErrorMsg = (err) => {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.detail ||
    err?.message ||
    'Something went wrong. Please try again.'
  );
};
