import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, LineChart, Line, Legend,
} from 'recharts';
import { complaintService } from '../services/complaintService';
import { StatsCard } from '../components/UIComponents';
import { MessageSquare, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];
const STATUS_COLORS = { Pending: '#f59e0b', 'In Progress': '#6366f1', Resolved: '#10b981', Rejected: '#ef4444' };

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl p-3 shadow-xl text-sm">
            {label && <p className="font-semibold text-gray-900 dark:text-white mb-1">{label}</p>}
            {payload.map((p, i) => (
                <p key={i} style={{ color: p.color }} className="font-medium">{p.name}: {p.value}</p>
            ))}
        </div>
    );
};

const Analytics = () => {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        complaintService.getAnalytics()
            .then(({ data }) => setAnalytics(data))
            .catch(() => toast.error('Failed to load analytics'))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-72 rounded-2xl" />)}
            </div>
        </div>
    );

    const total = analytics?.totalComplaints || 0;
    const getStatus = (s) => analytics?.byStatus?.find((x) => x._id === s)?.count || 0;

    const categoryData = analytics?.byCategory?.map((c) => ({ name: c._id, value: c.count })) || [];
    const statusData = analytics?.byStatus?.map((s) => ({ name: s._id, value: s.count, fill: STATUS_COLORS[s._id] })) || [];
    const locationData = analytics?.byLocation?.slice(0, 8).map((l) => ({ name: l._id, complaints: l.count })) || [];
    const trendData = analytics?.recentTrend?.map((t) => ({ date: t._id, complaints: t.count })) || [];

    return (
        <div className="space-y-6 animate-slide-up">
            {/* Stats */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                <StatsCard title="Total" value={total} icon={MessageSquare} gradient="bg-gradient-to-br from-primary-500 to-primary-700" delay={0} />
                <StatsCard title="Pending" value={getStatus('Pending')} icon={Clock} gradient="bg-gradient-to-br from-yellow-400 to-orange-500" delay={0.1} />
                <StatsCard title="Resolved" value={getStatus('Resolved')} icon={CheckCircle} gradient="bg-gradient-to-br from-emerald-400 to-green-600" delay={0.2} />
                <StatsCard title="High Priority" value={analytics?.highPriority || 0} icon={AlertTriangle} gradient="bg-gradient-to-br from-red-400 to-rose-600" delay={0.3} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Category pie chart */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card p-6">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-6">Complaints by Category</h3>
                    {categoryData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <PieChart>
                                <Pie data={categoryData} cx="50%" cy="50%" outerRadius={90} innerRadius={50} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                                    {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : <p className="text-center text-gray-400 py-20">No data available</p>}
                </motion.div>

                {/* Status bar chart */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="card p-6">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-6">Complaints by Status</h3>
                    {statusData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={statusData} barSize={40}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                <YAxis tick={{ fontSize: 12 }} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="value" name="Complaints" radius={[6, 6, 0, 0]}>
                                    {statusData.map((s, i) => <Cell key={i} fill={s.fill} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : <p className="text-center text-gray-400 py-20">No data available</p>}
                </motion.div>

                {/* Top locations */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="card p-6">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-6">Top Locations by Complaints</h3>
                    {locationData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={locationData} layout="vertical" barSize={20}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis type="number" tick={{ fontSize: 12 }} />
                                <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={100} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="complaints" fill="#6366f1" radius={[0, 6, 6, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : <p className="text-center text-gray-400 py-20">No data available</p>}
                </motion.div>

                {/* Trend line chart */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="card p-6">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-6">Complaint Trend (Last 30 Days)</h3>
                    {trendData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <LineChart data={trendData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                                <YAxis tick={{ fontSize: 12 }} />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend />
                                <Line type="monotone" dataKey="complaints" stroke="#6366f1" strokeWidth={2} dot={{ r: 4, fill: '#6366f1' }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : <p className="text-center text-gray-400 py-20">No trend data yet</p>}
                </motion.div>
            </div>

            {/* Resolution rate */}
            {total > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="card p-6">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Resolution Rate</h3>
                    <div className="flex items-center gap-4">
                        <div className="flex-1">
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-gray-600 dark:text-gray-400">Resolved</span>
                                <span className="font-bold text-gray-900 dark:text-white">{Math.round((getStatus('Resolved') / total) * 100)}%</span>
                            </div>
                            <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-emerald-400 to-green-600 rounded-full transition-all duration-1000"
                                    style={{ width: `${(getStatus('Resolved') / total) * 100}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default Analytics;