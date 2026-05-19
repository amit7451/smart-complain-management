import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageSquare, Clock, CheckCircle, AlertTriangle, PlusCircle, ArrowRight, Brain } from 'lucide-react';
import { complaintService, aiService } from '../services/complaintService';
import { StatsCard, StatusBadge, TableSkeleton } from '../components/UIComponents';
import { formatDate, CATEGORY_ICONS, truncate, getErrorMsg } from '../utils/helpers';
import toast from 'react-hot-toast';

const Dashboard = () => {
    const navigate = useNavigate();
    const [analytics, setAnalytics] = useState(null);
    const [recentComplaints, setRecentComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [analyzingId, setAnalyzingId] = useState(null);

    useEffect(() => {
        const load = async () => {
            try {
                const [analyticsRes, complaintsRes] = await Promise.all([
                    complaintService.getAnalytics(),
                    complaintService.getAll({ limit: 5 }),
                ]);
                setAnalytics(analyticsRes.data);
                setRecentComplaints(complaintsRes.data.complaints);
            } catch {
                toast.error('Failed to load dashboard data');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const getCount = (key, val) =>
        analytics?.byStatus?.find((s) => s._id === val)?.count || 0;

    const total = analytics?.totalComplaints || 0;
    const pending = getCount('status', 'Pending');
    const resolved = getCount('status', 'Resolved');
    const highPriority = analytics?.highPriority || 0;

    const stats = [
        { title: 'Total Complaints', value: total, icon: MessageSquare, gradient: 'bg-gradient-to-br from-primary-500 to-primary-700', delay: 0 },
        { title: 'Pending', value: pending, icon: Clock, gradient: 'bg-gradient-to-br from-yellow-400 to-orange-500', delay: 0.1 },
        { title: 'Resolved', value: resolved, icon: CheckCircle, gradient: 'bg-gradient-to-br from-emerald-400 to-green-600', delay: 0.2 },
        { title: 'High Priority', value: highPriority, icon: AlertTriangle, gradient: 'bg-gradient-to-br from-red-400 to-rose-600', delay: 0.3 },
    ];

    const handleQuickAnalyze = async (e, c) => {
        e.stopPropagation();
        if (analyzingId === c._id) return;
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
            setRecentComplaints((prev) =>
                prev.map((item) =>
                    item._id === c._id ? { ...item, aiAnalysis: data.analysis } : item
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
        <div className="space-y-8 animate-slide-up">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Overview</h2>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Monitor all complaints and their statuses</p>
                </div>
                <Link to="/complaints/new" className="btn-primary flex items-center gap-2">
                    <PlusCircle className="w-4 h-4" /> New Complaint
                </Link>
            </div>

            {/* Stats cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {stats.map((s) => (
                    <StatsCard key={s.title} {...s} subtitle={`Out of ${total} total`} />
                ))}
            </div>

            {/* Category breakdown */}
            {!loading && analytics?.byCategory?.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card p-6">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Complaints by Category</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {analytics.byCategory.map((c) => (
                            <div key={c._id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                                <span className="text-2xl">{CATEGORY_ICONS[c._id] || '📋'}</span>
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{c._id}</p>
                                    <p className="font-bold text-gray-900 dark:text-white">{c.count}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            )}

            {/* Recent complaints */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white">Recent Complaints</h3>
                    <Link to="/complaints" className="text-primary-600 dark:text-primary-400 text-sm font-medium flex items-center gap-1 hover:underline">
                        View all <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                {loading ? (
                    <TableSkeleton rows={5} />
                ) : recentComplaints.length === 0 ? (
                    <div className="card p-12 text-center">
                        <MessageSquare className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                        <p className="text-gray-500 dark:text-gray-400">No complaints yet</p>
                        <Link to="/complaints/new" className="btn-primary mt-4 inline-flex items-center gap-2">
                            <PlusCircle className="w-4 h-4" /> Register First Complaint
                        </Link>
                    </div>
                ) : (
                    <div className="card overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                                        {['Title', 'Category', 'Location', 'Status', 'AI Priority', 'Date', ''].map((h) => (
                                            <th key={h} className="text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider px-4 py-3 whitespace-nowrap">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                                    {recentComplaints.map((c) => (
                                        <tr
                                            key={c._id}
                                            onClick={() => navigate(`/complaints/${c._id}`)}
                                            className="hover:bg-primary-50/40 dark:hover:bg-primary-900/10 transition-colors cursor-pointer"
                                        >
                                            <td className="px-4 py-3">
                                                <span className="text-sm font-medium text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400">
                                                    {truncate(c.title, 40)}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                                    {CATEGORY_ICONS[c.category]} {c.category}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{c.location}</td>
                                            <td className="px-4 py-3"><StatusBadge status={c.status} /></td>

                                            {/* AI Priority badge */}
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

                                            <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{formatDate(c.createdAt)}</td>

                                            {/* AI Analyze button — stopPropagation so row click doesn't fire */}
                                            <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                                                <button
                                                    onClick={(e) => handleQuickAnalyze(e, c)}
                                                    disabled={analyzingId === c._id}
                                                    title={c.aiAnalysis?.priority ? 'Re-analyze with AI' : 'Analyze with AI'}
                                                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 whitespace-nowrap ${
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
                                                    {analyzingId === c._id ? 'Analyzing…' : c.aiAnalysis?.priority ? 'Re-analyze' : 'AI Analyze'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default Dashboard;