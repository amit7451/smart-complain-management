const axios = require('axios');
const Complaint = require('../models/Complaint');

const callAI = async (prompt) => {
    const response = await axios.post(
        `${process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1'}/chat/completions`,
        {
            model: process.env.AI_MODEL || 'openai/gpt-3.5-turbo',
            max_tokens: 800,
            messages: [
                {
                    role: 'system',
                    content:
                        'You are an expert complaint management AI assistant for a municipal/government system. Always respond in valid JSON format only, no markdown, no explanation outside JSON.',
                },
                { role: 'user', content: prompt },
            ],
        },
        {
            headers: {
                Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': process.env.FRONTEND_URL || 'https://smart-complaint.app',
                'X-Title': 'Smart Complaint Management System',
            },
            timeout: 30000,
        }
    );

    const content = response.data.choices[0].message.content.trim();
    // Strip any markdown code fences if present
    const cleaned = content.replace(/^```json\n?/, '').replace(/^```\n?/, '').replace(/\n?```$/, '');
    return JSON.parse(cleaned);
};

// @route   POST /api/ai/analyze
exports.analyzeComplaint = async (req, res, next) => {
    try {
        const { complaintId, title, description, category, location } = req.body;

        if (!title || !description) {
            return res.status(400).json({ message: 'Title and description are required for analysis' });
        }

        const prompt = `Analyze this citizen complaint and respond ONLY with this JSON structure:
{
  "priority": "Low|Medium|High|Critical",
  "department": "responsible department name",
  "summary": "2-3 sentence summary of the complaint",
  "suggestedResponse": "professional response to send to the complainant (2-3 sentences)"
}

Complaint Details:
Title: ${title}
Category: ${category || 'General'}
Location: ${location || 'Not specified'}
Description: ${description}

Rules:
- Water issues → Water Department
- Electricity → Electricity Board, High/Critical priority
- Garbage/Waste → Sanitation Department  
- Roads/Potholes → Public Works Department
- Noise → Police/Municipal Authority
- Safety → Police Department
- Electricity outage affecting hospital/critical = Critical
- Long pending issues = High priority
- Minor inconvenience = Low priority`;

        const analysis = await callAI(prompt);

        // If a complaintId is provided, save the analysis to the complaint
        if (complaintId) {
            await Complaint.findByIdAndUpdate(complaintId, {
                aiAnalysis: {
                    priority: analysis.priority,
                    department: analysis.department,
                    summary: analysis.summary,
                    suggestedResponse: analysis.suggestedResponse,
                    analyzedAt: new Date(),
                },
            });
        }

        res.json({
            message: 'AI analysis completed',
            analysis: {
                priority: analysis.priority,
                department: analysis.department,
                summary: analysis.summary,
                suggestedResponse: analysis.suggestedResponse,
                analyzedAt: new Date(),
            },
        });
    } catch (error) {
        if (error.response?.data) {
            console.error('OpenRouter API Error:', error.response.data);
            return res.status(502).json({
                message: 'AI service error. Please check your API key and try again.',
                detail: error.response.data?.error?.message || 'Unknown AI error',
            });
        }
        if (error instanceof SyntaxError) {
            return res.status(500).json({ message: 'AI returned invalid response. Please try again.' });
        }
        next(error);
    }
};

// @route   POST /api/ai/batch-analyze
exports.batchAnalyze = async (req, res, next) => {
    try {
        const pendingComplaints = await Complaint.find({
            'aiAnalysis.analyzedAt': null,
            status: 'Pending',
        }).limit(5);

        const results = [];
        for (const complaint of pendingComplaints) {
            try {
                const prompt = `Analyze complaint: Title: ${complaint.title}, Category: ${complaint.category}, Description: ${complaint.description}. 
Respond ONLY with JSON: {"priority":"Low|Medium|High|Critical","department":"name","summary":"brief","suggestedResponse":"response"}`;

                const analysis = await callAI(prompt);
                await Complaint.findByIdAndUpdate(complaint._id, {
                    aiAnalysis: { ...analysis, analyzedAt: new Date() },
                });
                results.push({ id: complaint._id, success: true });
            } catch (e) {
                results.push({ id: complaint._id, success: false, error: e.message });
            }
        }

        res.json({ message: `Batch analysis complete`, results });
    } catch (error) {
        next(error);
    }
};