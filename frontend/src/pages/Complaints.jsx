import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PlusCircle, Search, Filter, Trash2, RefreshCw, MessageSquare, Brain } from 'lucide-react';
import { complaintService, aiService } from '../services/complaintService';
import { StatusBadge, TableSkeleton, EmptyState, Modal } from '../components/UIComponents';
import { formatDate, CATEGORIES, STATUSES, CATEGORY_ICONS, truncate, getErrorMsg } from '../utils/helpers';
import toast from 'react-hot-toast';

const Complaints = () => {
    const navigate = useNavigate();
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);

    const [filters, setFilters] = useState({ category: '', status: '', q: '', location: '' });
    const [deleteId, setDeleteId] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [statusModal, setStatusModal] = useState(null);
    const [newStatus, setNewStatus] = useState('');

    // Track which complaint is currently being AI-analyzed
    const [analyzingId, setAnalyzingId] = useState(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            let res;
            if (filters.q || filters.location) {
                res = await complaintService.search({ q: filters.q, location: filters.location });
                setComplaints(res.data.complaints);
                setTotal(res.data.total);
                setPages(1);
            } else {
                res = await complaintService.getAll({
                    category: filters.category,
                    status: filters.status,
                    page,
                    limit: 15,
                });
                setComplaints(res.data.complaints);
                setTotal(res.data.total);
                setPages(res.data.pages);
            }
        } catch (err) {
            toast.error(getErrorMsg(err));
        } finally {
            setLoading(false);
        }
    }, [filters, page]);

    useEffect(() => { load(); }, [load]);

    const handleDelete = async () => {
        setDeleteLoading(true);
        try {
            await complaintService.delete(deleteId);
            toast.success('Complaint deleted');
            setDeleteId(null);
            load();
        } catch (err) {
            toast.error(getErrorMsg(err));
        } finally {
            setDeleteLoading(false);
        }
    };

    const handleStatusUpdate = async () => {
        if (!newStatus) return toast.error('Select a status');
        try {
            await complaintService.update(statusModal._id, { status: newStatus });
            toast.success('Status updated');
            setStatusModal(null);
            setNewStatus('');
            load();
        } catch (err) {
            toast.error(getErrorMsg(err));
        }
    };

    const handleFilterChange = (key, val) => {
        setFilters((p) => ({ ...p, [key]: val }));
        setPage(1);
    };

    // Run quick AI analysis inline, update the complaint in list without navigating away
    const handleQuickAnalyze = async (e, c) => {
        // Stop the row click from firing (which would navigate to detail)
        e.stopPropagation();

        if (analyzingId === c._id) return; // already in progress
        setAnalyzingId(c._id);
        const toastId = toast.loading(`Analyzing "${truncate(c.title, 30)}"…`);
        try {
            const { data } = await aiService.analyze({
                complaintId: c._id,
                title: c.title,
                description: c.description,
                category: c.category,
                location: c.location,
            });
            // Patch the complaint in the local list so the badge appears immediately
            setComplaints((prev) =>
                prev.map((item) =>
                    item._id === c._id
                        ? { ...item, aiAnalysis: data.analysis }
                        : item
                )
            );
            toast.success(`Analysis done — ${data.analysis.priority} priority`, { id: toastId });
        } catch (err) {
            toast.error(getErrorMsg(err), { id: toastId });
        } finally {
            setAnalyzingId(null);
        }
    };

    return (
        <div className="space-y-6 animate-slide-up">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">All Complaints</h2>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">{total} complaints found</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={load} className="btn-secondary flex items-center gap-2"><RefreshCw className="w-4 h-4" /> Refresh</button>
                    <Link to="/complaints/new" className="btn-primary flex items-center gap-2"><PlusCircle className="w-4 h-4" /> New</Link>
                </div>
            </div>

            {/* Filters */}
            <div className="card p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            value={filters.q} onChange={(e) => handleFilterChange('q', e.target.value)}
                            placeholder="Search title, name..." className="input pl-9 py-2 text-sm"
                        />
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            value={filters.location} onChange={(e) => handleFilterChange('location', e.target.value)}
                            placeholder="Search by location..." className="input pl-9 py-2 text-sm"
                        />
                    </div>
                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <select value={filters.category} onChange={(e) => handleFilterChange('category', e.target.value)} className="input pl-9 py-2 text-sm appearance-none">
                            <option value="">All Categories</option>
                            {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_ICONS[c]} {c}</option>)}
                        </select>
                    </div>
                    <select value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)} className="input py-2 text-sm appearance-none">
                        <option value="">All Statuses</option>
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
            </div>

            {/* Table */}
            {loading ? <TableSkeleton rows={8} /> : complaints.length === 0 ? (
                <EmptyState
                    icon={MessageSquare}
                    title="No complaints found"
                    description="Try adjusting your filters or register a new complaint."
                    action={<Link to="/complaints/new" className="btn-primary inline-flex items-center gap-2"><PlusCircle className="w-4 h-4" /> New Complaint</Link>}
                />
            ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                                    {['Title', 'Complainant', 'Category', 'Location', 'Status', 'AI', 'Date', 'Actions'].map((h) => (
                                        <th key={h} className="text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider px-4 py-3 whitespace-nowrap">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                                {complaints.map((c) => (
                                    // Clicking anywhere on the row navigates to detail
                                    <tr
                                        key={c._id}
                                        onClick={() => navigate(`/complaints/${c._id}`)}
                                        className="hover:bg-primary-50/40 dark:hover:bg-primary-900/10 transition-colors cursor-pointer"
                                    >
                                        <td className="px-4 py-3 max-w-xs">
                                            <span className="text-sm font-medium text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 block">
                                                {truncate(c.title, 45)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div>
                                                <p className="text-sm text-gray-900 dark:text-white font-medium">{c.name}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{c.email}</p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                                            {CATEGORY_ICONS[c.category]} {c.category}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">{c.location}</td>
                                        <td className="px-4 py-3 whitespace-nowrap"><StatusBadge status={c.status} /></td>

                                        {/* AI Priority column */}
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            {c.aiAnalysis?.priority ? (
                                                <span className={`badge text-xs font-semibold ${
                                                    c.aiAnalysis.priority === 'Critical' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                                    c.aiAnalysis.priority === 'High'     ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                                                    c.aiAnalysis.priority === 'Medium'   ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                                                                           'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                }`}>
                                                    {c.aiAnalysis.priority}
                                                </span>
                                            ) : (
                                                <span className="text-xs text-gray-400 dark:text-gray-600 italic">—</span>
                                            )}
                                        </td>

                                        <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">{formatDate(c.createdAt)}</td>

                                        {/* Actions — stopPropagation so clicks don't bubble to the row */}
                                        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex items-center gap-1">
                                                {/* AI Analyze button */}
                                                <button
                                                    onClick={(e) => handleQuickAnalyze(e, c)}
                                                    disabled={analyzingId === c._id}
                                                    title={c.aiAnalysis?.priority ? 'Re-analyze with AI' : 'Analyze with AI'}
                                                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                                                        c.aiAnalysis?.priority
                                                            ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/40'
                                                            : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 dark:hover:text-primary-400'
                                                    }`}
                                                >
                                                    {analyzingId === c._id ? (
                                                        <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                                    ) : (
                                                        <Brain className="w-3.5 h-3.5" />
                                                    )}
                                                    <span className="hidden sm:inline">
                                                        {analyzingId === c._id ? 'Analyzing…' : 'AI'}
                                                    </span>
                                                </button>

                                                {/* Update status */}
                                                <button
                                                    onClick={() => { setStatusModal(c); setNewStatus(c.status); }}
                                                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 text-gray-500 hover:text-blue-600 transition-colors"
                                                    title="Update Status"
                                                >
                                                    <RefreshCw className="w-4 h-4" />
                                                </button>

                                                {/* Delete */}
                                                <button
                                                    onClick={() => setDeleteId(c._id)}
                                                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-500 hover:text-red-600 transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {pages > 1 && (
                        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-800">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Page {page} of {pages}</p>
                            <div className="flex gap-2">
                                <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="btn-secondary py-1 px-3 text-sm disabled:opacity-40">Prev</button>
                                <button disabled={page === pages} onClick={() => setPage((p) => p + 1)} className="btn-secondary py-1 px-3 text-sm disabled:opacity-40">Next</button>
                            </div>
                        </div>
                    )}
                </motion.div>
            )}

            {/* Delete confirm modal */}
            <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Complaint">
                <p className="text-gray-600 dark:text-gray-400 mb-6">Are you sure you want to delete this complaint? This action cannot be undone.</p>
                <div className="flex justify-end gap-3">
                    <button onClick={() => setDeleteId(null)} className="btn-secondary">Cancel</button>
                    <button onClick={handleDelete} disabled={deleteLoading} className="btn-danger flex items-center gap-2">
                        {deleteLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Trash2 className="w-4 h-4" />}
                        Delete
                    </button>
                </div>
            </Modal>

            {/* Status update modal */}
            <Modal open={!!statusModal} onClose={() => setStatusModal(null)} title="Update Status">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Complaint: <span className="font-medium">{truncate(statusModal?.title, 50)}</span></p>
                <div className="mt-4 mb-6">
                    <label className="label">New Status</label>
                    <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="input">
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                <div className="flex justify-end gap-3">
                    <button onClick={() => setStatusModal(null)} className="btn-secondary">Cancel</button>
                    <button onClick={handleStatusUpdate} className="btn-primary">Update Status</button>
                </div>
            </Modal>
        </div>
    );
};

export default Complaints;