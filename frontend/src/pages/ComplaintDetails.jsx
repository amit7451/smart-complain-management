import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ArrowLeft, Brain, Trash2, RefreshCw, MapPin, Mail, User,
    Calendar, Tag, Activity, Sparkles, Building2, FileText, MessageSquare
} from 'lucide-react';
import { complaintService, aiService } from '../services/complaintService';
import { StatusBadge, PriorityBadge, Modal } from '../components/UIComponents';
import { formatDateTime, CATEGORY_ICONS, STATUSES, getErrorMsg } from '../utils/helpers';
import toast from 'react-hot-toast';

const ComplaintDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [complaint, setComplaint] = useState(null);
    const [loading, setLoading] = useState(true);
    const [analyzing, setAnalyzing] = useState(false);
    const [deleteModal, setDeleteModal] = useState(false);
    const [statusModal, setStatusModal] = useState(false);
    const [newStatus, setNewStatus] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await complaintService.getById(id);
                setComplaint(data.complaint);
                setNewStatus(data.complaint.status);
            } catch {
                toast.error('Complaint not found');
                navigate('/complaints');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id, navigate]);

    const handleAnalyze = async () => {
        setAnalyzing(true);
        try {
            const { data } = await aiService.analyze({
                complaintId: complaint._id,
                title: complaint.title,
                description: complaint.description,
                category: complaint.category,
                location: complaint.location,
            });
            setComplaint((p) => ({ ...p, aiAnalysis: data.analysis }));
            toast.success('AI analysis complete! ✨');
        } catch (err) {
            toast.error(getErrorMsg(err));
        } finally {
            setAnalyzing(false);
        }
    };

    const handleStatusUpdate = async () => {
        try {
            const { data } = await complaintService.update(id, { status: newStatus });
            setComplaint(data.complaint);
            setStatusModal(false);
            toast.success('Status updated');
        } catch (err) {
            toast.error(getErrorMsg(err));
        }
    };

    const handleDelete = async () => {
        try {
            await complaintService.delete(id);
            toast.success('Complaint deleted');
            navigate('/complaints');
        } catch (err) {
            toast.error(getErrorMsg(err));
        }
    };

    if (loading) return (
        <div className="space-y-4 animate-pulse">
            <div className="skeleton h-8 w-40 rounded" />
            <div className="skeleton h-64 rounded-2xl" />
            <div className="skeleton h-48 rounded-2xl" />
        </div>
    );

    if (!complaint) return null;

    const hasAI = complaint.aiAnalysis?.priority;

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-slide-up">
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate(-1)} className="btn-secondary p-2"><ArrowLeft className="w-4 h-4" /></button>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white line-clamp-1">{complaint.title}</h2>
                        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">ID: {complaint._id}</p>
                    </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                    <button onClick={() => setStatusModal(true)} className="btn-secondary flex items-center gap-2 text-sm">
                        <RefreshCw className="w-4 h-4" /> Update Status
                    </button>
                    <button onClick={handleAnalyze} disabled={analyzing} className="btn-primary flex items-center gap-2 text-sm">
                        {analyzing ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Brain className="w-4 h-4" />}
                        {analyzing ? 'Analyzing...' : hasAI ? 'Re-Analyze' : 'AI Analyze'}
                    </button>
                    <button onClick={() => setDeleteModal(true)} className="btn-danger flex items-center gap-2 text-sm">
                        <Trash2 className="w-4 h-4" /> Delete
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main content */}
                <div className="lg:col-span-2 space-y-6">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
                        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <FileText className="w-4 h-4 text-primary-500" /> Complaint Details
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{complaint.description}</p>
                    </motion.div>

                    {/* AI Analysis section */}
                    {hasAI ? (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-6 border-2 border-primary-100 dark:border-primary-900/30">
                            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-primary-500" /> AI Analysis Results
                            </h3>
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <span className="text-sm text-gray-500 dark:text-gray-400 w-28">Priority:</span>
                                    <PriorityBadge priority={complaint.aiAnalysis.priority} />
                                </div>
                                <div className="flex items-start gap-3">
                                    <Building2 className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Responsible Department</p>
                                        <p className="text-sm font-semibold text-gray-900 dark:text-white">{complaint.aiAnalysis.department}</p>
                                    </div>
                                </div>
                                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1.5">
                                        <FileText className="w-3 h-3" /> AI Summary
                                    </p>
                                    <p className="text-sm text-gray-700 dark:text-gray-300">{complaint.aiAnalysis.summary}</p>
                                </div>
                                <div className="bg-primary-50 dark:bg-primary-900/20 rounded-xl p-4">
                                    <p className="text-xs font-medium text-primary-600 dark:text-primary-400 mb-2 flex items-center gap-1.5">
                                        <MessageSquare className="w-3 h-3" /> Suggested Response to Citizen
                                    </p>
                                    <p className="text-sm text-gray-700 dark:text-gray-300">{complaint.aiAnalysis.suggestedResponse}</p>
                                </div>
                                {complaint.aiAnalysis.analyzedAt && (
                                    <p className="text-xs text-gray-400">Analyzed: {formatDateTime(complaint.aiAnalysis.analyzedAt)}</p>
                                )}
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-8 text-center border-2 border-dashed border-gray-200 dark:border-gray-700">
                            <Brain className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                            <p className="text-gray-500 dark:text-gray-400 mb-4">No AI analysis yet. Click "AI Analyze" to get instant insights.</p>
                            <button onClick={handleAnalyze} disabled={analyzing} className="btn-primary inline-flex items-center gap-2">
                                <Brain className="w-4 h-4" /> {analyzing ? 'Analyzing...' : 'Run AI Analysis'}
                            </button>
                        </motion.div>
                    )}
                </div>

                {/* Sidebar info */}
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="space-y-4">
                    <div className="card p-5">
                        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 uppercase tracking-wider">Information</h3>
                        <div className="space-y-3">
                            {[
                                { icon: Activity, label: 'Status', content: <StatusBadge status={complaint.status} /> },
                                { icon: Tag, label: 'Category', content: `${CATEGORY_ICONS[complaint.category]} ${complaint.category}` },
                                { icon: MapPin, label: 'Location', content: complaint.location },
                                { icon: User, label: 'Name', content: complaint.name },
                                { icon: Mail, label: 'Email', content: complaint.email },
                                { icon: Calendar, label: 'Registered', content: formatDateTime(complaint.createdAt) },
                            ].map(({ icon: Icon, label, content }) => (
                                <div key={label} className="flex items-start gap-3">
                                    <Icon className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                                    <div className="min-w-0">
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
                                        <div className="text-sm font-medium text-gray-900 dark:text-white break-words">
                                            {typeof content === 'string' ? content : content}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Modals */}
            <Modal open={deleteModal} onClose={() => setDeleteModal(false)} title="Delete Complaint">
                <p className="text-gray-600 dark:text-gray-400 mb-6">Delete "{complaint.title}"? This cannot be undone.</p>
                <div className="flex justify-end gap-3">
                    <button onClick={() => setDeleteModal(false)} className="btn-secondary">Cancel</button>
                    <button onClick={handleDelete} className="btn-danger flex items-center gap-2"><Trash2 className="w-4 h-4" /> Delete</button>
                </div>
            </Modal>

            <Modal open={statusModal} onClose={() => setStatusModal(false)} title="Update Status">
                <div className="mb-6">
                    <label className="label">New Status</label>
                    <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="input">
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                <div className="flex justify-end gap-3">
                    <button onClick={() => setStatusModal(false)} className="btn-secondary">Cancel</button>
                    <button onClick={handleStatusUpdate} className="btn-primary">Update</button>
                </div>
            </Modal>
        </div>
    );
};

export default ComplaintDetail;