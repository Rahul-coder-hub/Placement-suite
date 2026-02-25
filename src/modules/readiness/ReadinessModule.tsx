import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useUnifiedStore } from '../../engines/useUnifiedStore';
import { useNotifications } from '../../engines/NotificationContext';
import { analyzeJD } from '../../engines/readinessEngine';
import { Zap, CheckCircle2, Calendar, FileText } from 'lucide-react';

export const ReadinessModule = () => {
    const { readiness, addReadinessEntry, updateReadinessEntry } = useUnifiedStore();
    const { showNotification } = useNotifications();
    const [activeEntryId, setActiveEntryId] = useState<string | null>(null);

    const [company, setCompany] = useState('');
    const [role, setRole] = useState('');
    const [jd, setJd] = useState('');

    const activeEntry = useMemo(() => readiness.find(r => r.id === activeEntryId), [readiness, activeEntryId]);

    const handleAnalyze = () => {
        if (!jd) return;
        const entry = analyzeJD(company, role, jd);
        addReadinessEntry(entry);
        setActiveEntryId(entry.id);
        showNotification(`Analysis complete for ${company}!`, 'success');
    };

    const handleConfidenceToggle = (skill: string) => {
        if (!activeEntry) return;
        const current = activeEntry.skillConfidenceMap[skill];
        const next = current === 'know' ? 'practice' : 'know';

        const knowCount = Object.values({ ...activeEntry.skillConfidenceMap, [skill]: next }).filter(v => v === 'know').length;
        const totalCount = Object.keys(activeEntry.skillConfidenceMap).length;
        const bonus = Math.round((knowCount / totalCount) * 20);

        updateReadinessEntry(activeEntry.id, {
            skillConfidenceMap: { ...activeEntry.skillConfidenceMap, [skill]: next },
            finalScore: Math.min(activeEntry.baseScore + bonus, 100)
        });
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {!activeEntry ? (
                <div className="max-w-2xl mx-auto space-y-6 py-12">
                    <div className="text-center space-y-2">
                        <h2 className="text-3xl font-black text-black">Readiness Analysis</h2>
                        <p className="text-gray-400 font-medium italic">Paste the Job Description to generate your 7-day prep plan</p>
                    </div>

                    <div className="card p-8 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Company</label>
                                <input
                                    type="text"
                                    value={company}
                                    onChange={e => setCompany(e.target.value)}
                                    placeholder="e.g. Amazon"
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-black transition-all font-medium text-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Role</label>
                                <input
                                    type="text"
                                    value={role}
                                    onChange={e => setRole(e.target.value)}
                                    placeholder="e.g. SDE Intern"
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-black transition-all font-medium text-sm"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Job Description</label>
                            <textarea
                                value={jd}
                                onChange={e => setJd(e.target.value)}
                                rows={8}
                                placeholder="Paste JD text here..."
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-black transition-all font-medium text-sm resize-none"
                            />
                        </div>

                        <button
                            onClick={handleAnalyze}
                            className="w-full py-4 bg-black text-white rounded-xl font-black uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                        >
                            <Zap size={18} />
                            Generate Prep Plan
                        </button>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-black">{activeEntry.role} @ {activeEntry.company}</h2>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{activeEntry.companyIntel?.industry || 'Technology'}</span>
                                    <span className="text-gray-300">•</span>
                                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">{activeEntry.companyIntel?.size || 'N/A'}</span>
                                </div>
                            </div>
                            <button
                                onClick={() => setActiveEntryId(null)}
                                className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-black"
                            >
                                New Analysis
                            </button>
                        </div>

                        <div className="flex gap-4">
                            <Link
                                to="/resume"
                                state={{ analysisId: activeEntry.id }}
                                className="flex-1 py-4 bg-indigo-600 text-white rounded-xl font-black uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 no-underline"
                            >
                                <FileText size={18} />
                                Optimize Resume for this JD
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="card shadow-sm border-gray-100 p-6 bg-white rounded-xl border">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">Readiness Score</h3>
                                <div className="flex items-end gap-4">
                                    <span className="text-5xl font-black">{activeEntry.finalScore}%</span>
                                    <div className="mb-1 text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                                        +{activeEntry.finalScore - activeEntry.baseScore}% Bonus
                                    </div>
                                </div>
                            </div>

                            <div className="card shadow-sm border-gray-100 p-6 bg-white rounded-xl border">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">Skill Breakdown</h3>
                                <div className="flex flex-wrap gap-2">
                                    {Object.entries(activeEntry.skillConfidenceMap || {}).map(([skill, status]) => (
                                        <button
                                            key={skill}
                                            onClick={() => handleConfidenceToggle(skill)}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all border ${status === 'know'
                                                ? 'bg-green-600 text-white border-green-600'
                                                : 'bg-white text-gray-400 border-gray-100 hover:border-gray-300'
                                                }`}
                                        >
                                            {skill}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="card shadow-sm border-gray-100 p-6 bg-white rounded-xl border">
                            <h3 className="text-lg font-black mb-8 flex items-center gap-2">
                                <Calendar size={20} className="text-indigo-600" />
                                7-Day Intensive Prep Plan
                            </h3>
                            <div className="space-y-8">
                                {activeEntry.plan7Days?.map((day, idx) => (
                                    <div key={idx} className="flex gap-6">
                                        <div className="w-16 shrink-0 text-center">
                                            <div className="text-[10px] font-black uppercase tracking-widest text-indigo-600 mb-1">{day.day}</div>
                                            <div className="w-0.5 h-12 bg-gray-100 mx-auto" />
                                        </div>
                                        <div className="flex-1 pb-4">
                                            <h4 className="font-bold text-sm mb-3">{day.focus}</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                {day.tasks.map((task, tidx) => (
                                                    <div key={tidx} className="flex items-center gap-2 text-xs text-gray-500 font-medium bg-gray-50 px-3 py-2 rounded-lg border border-gray-100">
                                                        <CheckCircle2 size={12} className="text-green-500" />
                                                        {task}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-8">
                        <div className="card shadow-sm border-gray-100 p-6 bg-white rounded-xl border">
                            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">Hiring Rounds</h3>
                            <div className="space-y-4">
                                {activeEntry.roundMapping?.map((round, idx) => (
                                    <div key={idx} className="space-y-2">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-black text-white text-[10px] font-bold flex items-center justify-center">
                                                {idx + 1}
                                            </div>
                                            <span className="font-bold text-sm">{round.roundTitle}</span>
                                        </div>
                                        <p className="text-xs text-gray-400 leading-relaxed pl-8">{round.whyItMatters}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="card shadow-sm border-gray-100 p-6 bg-black text-white rounded-xl border">
                            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">Top AI Interview Questions</h3>
                            <div className="space-y-4">
                                {activeEntry.questions?.map((q, idx) => (
                                    <div key={idx} className="p-3 bg-white/5 rounded-lg border border-white/10 text-xs font-medium leading-relaxed">
                                        {q}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
