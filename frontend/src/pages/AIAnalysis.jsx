import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Sparkles, Building2, FileText, MessageSquare, Zap, AlertCircle } from 'lucide-react';
import { aiService } from '../services/complaintService';
import { PriorityBadge } from '../components/UIComponents';
import { CATEGORIES, getErrorMsg } from '../utils/helpers';
import toast from 'react-hot-toast';

const AIAnalysis = () => {
    const [form, setForm] = useState({ title: '', description: '', category: '', location: '' });
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

    const handleAnalyze = async (e) => {
        e.preventDefault();
        if (!form.title || !form.description) return toast.error('Title and description are required');
        if (form.description.length < 10) return toast.error('Description is too short for analysis');
        setLoading(true);
        setResult(null);
        try {
            const { data } = await aiService.analyze(form);
            setResult(data.analysis);
            toast.success('Analysis complete! ✨');
        } catch (err) {
            toast.error(getErrorMsg(err));
        } finally {
            setLoading(false);
        }
    };

    const examples = [
        { title: 'Water pipe burst on main road', description: 'There is a major water pipe burst near the main road causing flooding and waterlogging for the past 3 days. Water is being wasted and the road has become dangerous for pedestrians.', category: 'Water', location: 'Ghaziabad' },
        { title: 'Electricity outage in colony', description: 'Our entire colony has been without electricity for the last 18 hours. Multiple calls to the helpline have gone unanswered. Elderly patients on medical equipment are at serious risk.', category: 'Electricity', location: 'Noida' },
        { title: 'Garbage not collected for 2 weeks', description: 'The garbage collection truck has not visited our area for over two weeks. Garbage is piling up on streets causing severe hygiene issues and foul smell.', category: 'Sanitation', location: 'Delhi' },
    ];

    const fillExample = (ex) => setForm(ex);

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-slide-up">
            {/* Header */}
            <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-primary-500/30">
                    <Brain className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">AI Complaint Analyzer</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-md mx-auto">
                    Paste any complaint text and get instant AI-powered analysis — priority, department, summary, and a draft response.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Form */}
                <div className="lg:col-span-3">
                    <div className="card p-6">
                        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <FileText className="w-4 h-4 text-primary-500" /> Complaint Input
                        </h3>
                        <form onSubmit={handleAnalyze} className="space-y-4">
                            <div>
                                <label className="label">Complaint Title <span className="text-red-500">*</span></label>
                                <input name="title" value={form.title} onChange={handleChange} placeholder="Brief title of the complaint" className="input" />
                            </div>
                            <div>
                                <label className="label">Category</label>
                                <select name="category" value={form.category} onChange={handleChange} className="input appearance-none">
                                    <option value="">Select category (optional)</option>
                                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="label">Location</label>
                                <input name="location" value={form.location} onChange={handleChange} placeholder="Area or city (optional)" className="input" />
                            </div>
                            <div>
                                <label className="label">Complaint Description <span className="text-red-500">*</span></label>
                                <textarea
                                    name="description" value={form.description} onChange={handleChange}
                                    placeholder="Describe the complaint in detail for accurate AI analysis..."
                                    rows={6} className="input resize-none"
                                />
                                <p className="text-xs text-gray-400 mt-1">{form.description.length} characters</p>
                            </div>
                            <button type="submit" disabled={loading} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                                {loading ? (
                                    <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Analyzing with AI...</>
                                ) : (
                                    <><Sparkles className="w-4 h-4" /> Analyze Complaint</>
                                )}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Right side: Examples + Result */}
                <div className="lg:col-span-2 space-y-4">
                    {/* Quick examples */}
                    <div className="card p-5">
                        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                            <Zap className="w-4 h-4 text-yellow-500" /> Quick Examples
                        </h3>
                        <div className="space-y-2">
                            {examples.map((ex, i) => (
                                <button key={i} onClick={() => fillExample(ex)} className="w-full text-left p-3 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-primary-300 dark:hover:border-primary-700 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all duration-200 text-sm text-gray-700 dark:text-gray-300">
                                    <p className="font-medium">{ex.title}</p>
                                    <p className="text-xs text-gray-500 mt-0.5">{ex.category} · {ex.location}</p>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Info box */}
                    <div className="card p-5 bg-gradient-to-br from-primary-50 to-indigo-50 dark:from-primary-900/20 dark:to-indigo-900/20 border-primary-100 dark:border-primary-800">
                        <h3 className="text-sm font-semibold text-primary-700 dark:text-primary-400 mb-3 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" /> How it works
                        </h3>
                        <ul className="text-xs text-primary-600 dark:text-primary-400 space-y-1.5">
                            <li>🎯 Detects complaint priority level</li>
                            <li>🏛️ Recommends responsible department</li>
                            <li>📝 Generates concise summary</li>
                            <li>💬 Drafts a citizen response</li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* AI Result */}
            <AnimatePresence>
                {result && (
                    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} className="card p-6 border-2 border-primary-100 dark:border-primary-900/30">
                        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-primary-500" /> AI Analysis Results
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium uppercase tracking-wide">Priority Level</p>
                                <PriorityBadge priority={result.priority} />
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium uppercase tracking-wide flex items-center gap-1.5"><Building2 className="w-3 h-3" /> Department</p>
                                <p className="text-sm font-bold text-gray-900 dark:text-white">{result.department}</p>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-5">
                                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-2 flex items-center gap-1.5 uppercase tracking-wide">
                                    <FileText className="w-3 h-3" /> AI Summary
                                </p>
                                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{result.summary}</p>
                            </div>
                            <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-5">
                                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-2 flex items-center gap-1.5 uppercase tracking-wide">
                                    <MessageSquare className="w-3 h-3" /> Suggested Citizen Response
                                </p>
                                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{result.suggestedResponse}</p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AIAnalysis;