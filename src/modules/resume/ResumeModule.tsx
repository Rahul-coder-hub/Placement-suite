import { useState, useMemo, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useUnifiedStore } from '../../engines/useUnifiedStore';
import { calculateATSScore, suggestResumeOptimizations } from '../../engines/atsEngine';
import { User, Sparkles } from 'lucide-react';

export const ResumeModule = () => {
    const { resume, updateResume, atsScore, updateAtsScore, readiness } = useUnifiedStore();
    const location = useLocation();
    const [activeAnalysisId, setActiveAnalysisId] = useState<string | 'none'>('none');

    useEffect(() => {
        if (location.state?.analysisId) {
            setActiveAnalysisId(location.state.analysisId);
        }
    }, [location.state]);

    const activeAnalysis = useMemo(() => readiness.find(r => r.id === activeAnalysisId), [readiness, activeAnalysisId]);

    const score = useMemo(() => {
        if (activeAnalysis) return calculateATSScore(resume, activeAnalysis.jd);
        return atsScore;
    }, [resume, activeAnalysis, atsScore]);

    const suggestions = useMemo(() => {
        if (activeAnalysis) return suggestResumeOptimizations(resume, activeAnalysis.jd);
        return [];
    }, [resume, activeAnalysis]);

    const handleUpdate = (path: string, value: any) => {
        const keys = path.split('.');
        const next = { ...resume };
        let curr: any = next;
        for (let i = 0; i < keys.length - 1; i++) {
            curr[keys[i]] = { ...curr[keys[i]] };
            curr = curr[keys[i]];
        }
        curr[keys[keys.length - 1]] = value;
        updateResume(next);
        if (!activeAnalysis) updateAtsScore(calculateATSScore(next, ""));
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-180px)] overflow-hidden">
            <div className="lg:col-span-5 overflow-y-auto pr-4 space-y-8 pb-12">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-black">AI Resume Builder</h2>
                    <select
                        value={activeAnalysisId}
                        onChange={e => setActiveAnalysisId(e.target.value)}
                        className="bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-[10px] font-black uppercase tracking-widest outline-none"
                    >
                        <option value="none">Generic Optimization</option>
                        {readiness.map(r => (
                            <option key={r.id} value={r.id}>{r.company} Analysis</option>
                        ))}
                    </select>
                </div>

                <div className="space-y-6">
                    <section className="card p-6 bg-white rounded-xl border border-gray-100 shadow-sm border">
                        <div className="flex items-center gap-2 mb-4">
                            <User size={18} className="text-gray-400" />
                            <h3 className="text-xs font-black uppercase tracking-widest text-gray-900">Personal Info</h3>
                        </div>
                        <div className="space-y-4">
                            <input
                                type="text"
                                value={resume.personalInfo.name}
                                onChange={e => handleUpdate('personalInfo.name', e.target.value)}
                                placeholder="Full Name"
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-black"
                            />
                            <div className="grid grid-cols-2 gap-4">
                                <input
                                    type="email"
                                    value={resume.personalInfo.email}
                                    onChange={e => handleUpdate('personalInfo.email', e.target.value)}
                                    placeholder="Email"
                                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-black"
                                />
                                <input
                                    type="text"
                                    value={resume.personalInfo.phone}
                                    onChange={e => handleUpdate('personalInfo.phone', e.target.value)}
                                    placeholder="Phone"
                                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-black"
                                />
                            </div>
                        </div>
                    </section>
                </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col shadow-xl">
                <div className="h-16 bg-gray-50 border-b border-gray-100 flex items-center justify-between px-8">
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">ATS Match</span>
                        <span className={`text-sm font-black ${score > 70 ? 'text-green-600' : 'text-amber-600'}`}>{score}%</span>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-12 bg-gray-50/50">
                    <div className="max-w-[100%] mx-auto bg-white shadow-2xl p-12 min-h-[1000px] border border-gray-200">
                        <div className="text-center border-b-[3px] border-black pb-8 mb-8">
                            <h1 className="text-3xl font-black uppercase tracking-tighter mb-2">{resume.personalInfo.name || 'YOUR NAME'}</h1>
                        </div>
                        {/* More preview implementation can be added here */}
                    </div>
                </div>

                {suggestions.length > 0 && (
                    <div className="bg-amber-50 border-t border-amber-100 p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Sparkles size={14} className="text-amber-600" />
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-700">AI Optimization</h4>
                        </div>
                        <ul className="space-y-1">
                            {suggestions.map((s, i) => (
                                <li key={i} className="text-[10px] text-amber-600 font-bold">{s}</li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
};
