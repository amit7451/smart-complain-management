import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle } from 'lucide-react';

// ─── Status Badge ─────────────────────────────────────────────────────────────
const STATUS_STYLES = {
  Pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  'In Progress': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  Resolved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  Rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export const StatusBadge = ({ status }) => (
  <span className={`badge ${STATUS_STYLES[status] || 'bg-gray-100 text-gray-600'}`}>
    <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
    {status}
  </span>
);

// ─── Priority Badge ───────────────────────────────────────────────────────────
const PRIORITY_STYLES = {
  Low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  Medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  High: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  Critical: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export const PriorityBadge = ({ priority }) => (
  <span className={`badge ${PRIORITY_STYLES[priority] || 'bg-gray-100 text-gray-600'}`}>
    {priority === 'Critical' && <AlertTriangle className="w-3 h-3" />}
    {priority || '—'}
  </span>
);

// ─── Stats Card ───────────────────────────────────────────────────────────────
export const StatsCard = ({ title, value, subtitle, icon: Icon, gradient, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className={`gradient-card ${gradient}`}
  >
    {/* Background decoration */}
    <div className="absolute inset-0 opacity-10">
      <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-white" />
      <div className="absolute -bottom-6 -left-2 w-20 h-20 rounded-full bg-white" />
    </div>
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium text-white/80">{title}</p>
        <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
      <p className="text-3xl font-bold text-white">{value ?? '—'}</p>
      {subtitle && <p className="text-xs text-white/70 mt-1">{subtitle}</p>}
    </div>
  </motion.div>
);

// ─── Table Skeleton ───────────────────────────────────────────────────────────
export const TableSkeleton = ({ rows = 5 }) => (
  <div className="card overflow-hidden">
    <div className="p-4 border-b border-gray-100 dark:border-gray-800">
      <div className="skeleton h-4 w-1/3 rounded" />
    </div>
    <div className="divide-y divide-gray-50 dark:divide-gray-800">
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3">
          <div className="skeleton h-4 w-2/5 rounded" />
          <div className="skeleton h-4 w-1/5 rounded" />
          <div className="skeleton h-4 w-1/6 rounded" />
          <div className="skeleton h-5 w-16 rounded-full" />
          <div className="skeleton h-4 w-1/6 rounded ml-auto" />
        </div>
      ))}
    </div>
  </div>
);

// ─── Empty State ──────────────────────────────────────────────────────────────
export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="card p-16 text-center">
    {Icon && <Icon className="w-14 h-14 text-gray-300 dark:text-gray-600 mx-auto mb-4" />}
    <h3 className="text-base font-semibold text-gray-700 dark:text-gray-300 mb-2">{title}</h3>
    {description && <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-xs mx-auto">{description}</p>}
    {action}
  </div>
);

// ─── Modal ────────────────────────────────────────────────────────────────────
export const Modal = ({ open, onClose, title, children }) => (
  <AnimatePresence>
    {open && (
      <>
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 30, stiffness: 400 }}
          className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md"
        >
          <div className="card p-6 mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h3>
              <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            {children}
          </div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);
