import { useState, useMemo } from 'react';
import { useUnifiedStore } from '../../engines/useUnifiedStore';
import { calculateMatchScore } from '../../jobsData';
import type { JobStatus } from '../../jobsData';
import { MapPin, Briefcase, Layers, Search, CheckCircle2 } from 'lucide-react';

const JobCard = ({ job, score, status, onStatusChange, onSave, onOpen, isSaved }: any) => {
    return (
        <div className="card hover:shadow-lg transition-all group border-gray-100 p-6 bg-white rounded-xl border">
            <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded bg-gray-50 text-gray-500 border border-gray-100">
                    {job.source}
                </span>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                        {score}% Match
                    </span>
                    <button onClick={() => onSave(job.id)} className={`text-gray-300 hover:text-red-500 ${isSaved ? 'text-red-500' : ''}`}>
                        <CheckCircle2 size={16} />
                    </button>
                </div>
            </div>

            <h3 className="font-bold text-lg leading-tight mb-1 group-hover:text-indigo-600 transition-colors">{job.title}</h3>
            <p className="text-sm font-semibold text-gray-500 mb-4">{job.company}</p>

            <div className="flex flex-wrap gap-x-4 gap-y-2 mb-6">
                <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                    <MapPin size={12} /> {job.location}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                    <Briefcase size={12} /> {job.mode}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                    <Layers size={12} /> {job.experience}
                </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
                {(['Not Applied', 'Applied', 'Rejected', 'Selected'] as JobStatus[]).map(s => (
                    <button
                        key={s}
                        onClick={() => onStatusChange(job.id, s)}
                        className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded transition-all border ${s === status
                            ? 'bg-black text-white border-black'
                            : 'bg-white text-gray-400 border-gray-100 hover:border-gray-300'
                            }`}
                    >
                        {s}
                    </button>
                ))}
            </div>

            <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
                <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">
                    {job.postedDaysAgo === 0 ? 'Today' : `${job.postedDaysAgo}D ago`}
                </span>
                <button onClick={() => onOpen(job)} className="text-xs font-black uppercase tracking-widest text-indigo-600">
                    View Details
                </button>
            </div>
        </div>
    );
};

export const JobsModule = () => {
    const { jobs, savedJobIds, preferences, saveSavedIds } = useUnifiedStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<JobStatus | 'All'>('All');

    const filteredJobs = useMemo(() => {
        return jobs.map(j => ({
            ...j,
            score: preferences ? calculateMatchScore(j, preferences) : 0,
        })).filter(j => {
            const matchesSearch = !searchTerm || j.title.toLowerCase().includes(searchTerm.toLowerCase()) || j.company.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'All' || (j.status || 'Not Applied') === statusFilter;
            return matchesSearch && matchesStatus;
        }).sort((a, b) => b.score - a.score);
    }, [jobs, searchTerm, statusFilter, preferences]);

    const handleSave = (id: string) => {
        const next = savedJobIds.includes(id) ? savedJobIds.filter(i => i !== id) : [...savedJobIds, id];
        saveSavedIds(next);
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                <div className="relative flex-1 max-w-md w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search matching roles..."
                        className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-black transition-all text-sm font-medium"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex items-center gap-3">
                    <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value as any)}
                        className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm font-bold uppercase tracking-widest outline-none border-gray-200"
                    >
                        <option value="All">All Status</option>
                        <option value="Not Applied">Not Applied</option>
                        <option value="Applied">Applied</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Selected">Selected</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredJobs.slice(0, 12).map(job => (
                    <JobCard
                        key={job.id}
                        job={job}
                        score={job.score}
                        status={job.status || 'Not Applied'}
                        isSaved={savedJobIds.includes(job.id)}
                        onSave={handleSave}
                        onOpen={(j: any) => console.log('Open', j)}
                        onStatusChange={(id: string, s: string) => console.log('Status', id, s)}
                    />
                ))}
            </div>
        </div>
    );
};
