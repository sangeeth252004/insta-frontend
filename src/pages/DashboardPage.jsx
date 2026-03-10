import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ReelGrid from '../components/ReelGrid';
import { getReels, deleteReel, publishReel, resetReel } from '../services/api';
import toast from 'react-hot-toast';
import { FiUpload, FiFilm, FiCalendar, FiCheck, FiXCircle } from 'react-icons/fi';

const STATUSES = ['all', 'uploaded', 'edited', 'scheduled', 'publishing', 'posted', 'failed'];

export default function DashboardPage() {
  const [reels, setReels] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchReels = async () => {
    setLoading(true);
    try {
      const data = await getReels(filter === 'all' ? null : filter);
      setReels(data);
    } catch (err) {
      toast.error('Failed to load reels');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchReels();
  }, [filter]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this reel?')) return;
    try {
      await deleteReel(id);
      setReels((prev) => prev.filter((r) => r.id !== id));
      toast.success('Reel deleted');
    } catch {
      toast.error('Failed to delete reel');
    }
  };

  const handlePublish = async (id) => {
    if (!confirm('Publish this reel to Instagram now?')) return;
    try {
      toast.loading('Publishing to Instagram...', { id: 'publish' });
      await publishReel(id);
      toast.dismiss('publish');
      toast.success('Reel published!');
      fetchReels();
    } catch (err) {
      toast.dismiss('publish');
      toast.error(`Publish failed: ${err.response?.data?.error || err.message}`);
      fetchReels();
    }
  };

  const handleReset = async (id) => {
    try {
      await resetReel(id);
      toast.success('Reel reset');
      fetchReels();
    } catch {
      toast.error('Failed to reset reel');
    }
  };

  // Stats
  const stats = {
    total: reels.length,
    uploaded: reels.filter((r) => r.status === 'uploaded').length,
    scheduled: reels.filter((r) => r.status === 'scheduled').length,
    posted: reels.filter((r) => r.status === 'posted').length,
    failed: reels.filter((r) => r.status === 'failed').length,
  };

  return (
    <div>
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
        <StatCard icon={FiFilm} label="Total" value={stats.total} color="text-gray-300" />
        <StatCard icon={FiUpload} label="Uploaded" value={stats.uploaded} color="text-blue-400" />
        <StatCard icon={FiCalendar} label="Scheduled" value={stats.scheduled} color="text-purple-400" />
        <StatCard icon={FiCheck} label="Posted" value={stats.posted} color="text-green-400" />
        <StatCard icon={FiXCircle} label="Failed" value={stats.failed} color="text-red-400" />
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm capitalize whitespace-nowrap transition-colors ${
              filter === s
                ? 'bg-purple-600 text-white'
                : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="text-center py-20 text-gray-500">Loading...</div>
      ) : (
        <ReelGrid reels={reels} onDelete={handleDelete} onPublish={handlePublish} onReset={handleReset} />
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-[#1a1a1a] rounded-xl p-4 border border-gray-800">
      <div className="flex items-center gap-2 mb-1">
        <Icon className={color} size={16} />
        <span className="text-xs text-gray-500">{label}</span>
      </div>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
    </div>
  );
}
