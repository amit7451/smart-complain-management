import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Send, ArrowLeft } from 'lucide-react';
import { complaintService } from '../services/complaintService';
import { CATEGORIES, STATUSES, getErrorMsg } from '../utils/helpers';
import toast from 'react-hot-toast';

const INIT = { name: '', email: '', title: '', description: '', category: '', location: '', status: 'Pending' };

// ─── Field component defined OUTSIDE AddComplaint so React never remounts it ──
// Defining a component inside another component's render body causes React to
// treat it as a new type on every render, destroying focus on every keystroke.
const Field = ({ name, label, type = 'text', placeholder, value, error, onChange }) => (
    <div>
        <label className="label">{label} <span className="text-red-500">*</span></label>
        <input
            name={name}
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className={`input ${error ? 'border-red-400 focus:ring-red-400' : ''}`}
        />
        {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
);

const AddComplaint = () => {
    const [form, setForm] = useState(INIT);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const navigate = useNavigate();

    const validate = () => {
        const e = {};
        if (!form.name.trim()) e.name = 'Name is required';
        if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Valid email required';
        if (!form.title.trim()) e.title = 'Title is required';
        if (!form.description.trim() || form.description.length < 20) e.description = 'Description must be at least 20 characters';
        if (!form.category) e.category = 'Category is required';
        if (!form.location.trim()) e.location = 'Location is required';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((p) => ({ ...p, [name]: value }));
        if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        setLoading(true);
        try {
            await complaintService.create(form);
            toast.success('Complaint registered successfully! 🎉');
            navigate('/complaints');
        } catch (err) {
            toast.error(getErrorMsg(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto animate-slide-up">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <button onClick={() => navigate(-1)} className="btn-secondary p-2">
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">New Complaint</h2>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">Fill in all details to register your complaint</p>
                </div>
            </div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6 lg:p-8">
                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Personal info */}
                    <div>
                        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-4">Personal Information</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Field
                                name="name"
                                label="Full Name"
                                placeholder="Your full name"
                                value={form.name}
                                error={errors.name}
                                onChange={handleChange}
                            />
                            <Field
                                name="email"
                                label="Email Address"
                                type="email"
                                placeholder="you@example.com"
                                value={form.email}
                                error={errors.email}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <hr className="border-gray-100 dark:border-gray-800" />

                    {/* Complaint details */}
                    <div>
                        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-4">Complaint Details</h3>
                        <div className="space-y-4">
                            <Field
                                name="title"
                                label="Complaint Title"
                                placeholder="Brief title describing the issue"
                                value={form.title}
                                error={errors.title}
                                onChange={handleChange}
                            />

                            <div>
                                <label className="label">Description <span className="text-red-500">*</span></label>
                                <textarea
                                    name="description" value={form.description} onChange={handleChange}
                                    placeholder="Provide a detailed description of the issue (at least 20 characters)"
                                    rows={4}
                                    className={`input resize-none ${errors.description ? 'border-red-400 focus:ring-red-400' : ''}`}
                                />
                                <div className="flex justify-between mt-1">
                                    {errors.description ? <p className="text-xs text-red-500">{errors.description}</p> : <span />}
                                    <p className="text-xs text-gray-400">{form.description.length} chars</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div>
                                    <label className="label">Category <span className="text-red-500">*</span></label>
                                    <select name="category" value={form.category} onChange={handleChange} className={`input appearance-none ${errors.category ? 'border-red-400 focus:ring-red-400' : ''}`}>
                                        <option value="">Select category</option>
                                        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                    {errors.category && <p className="mt-1 text-xs text-red-500">{errors.category}</p>}
                                </div>

                                <div>
                                    <label className="label">Location <span className="text-red-500">*</span></label>
                                    <input
                                        name="location" value={form.location} onChange={handleChange}
                                        placeholder="Area, City"
                                        className={`input ${errors.location ? 'border-red-400 focus:ring-red-400' : ''}`}
                                    />
                                    {errors.location && <p className="mt-1 text-xs text-red-500">{errors.location}</p>}
                                </div>

                                <div>
                                    <label className="label">Initial Status</label>
                                    <select name="status" value={form.status} onChange={handleChange} className="input appearance-none">
                                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1">Cancel</button>
                        <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                            {loading ? (
                                <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Submitting...</>
                            ) : (
                                <><Send className="w-4 h-4" /> Submit Complaint</>
                            )}
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default AddComplaint;