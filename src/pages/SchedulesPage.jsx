import { useState, useEffect } from 'react';
import { getSchedules, cancelSchedule } from '../services/api';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiCalendar, FiTrash2, FiClock } from 'react-icons/fi';

export default function SchedulesPage() {
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      setReels(await getSchedules());
    } catch {
      toast.error('Failed to load schedules');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this schedule?')) return;
    try {
      await cancelSchedule(id);
      toast.success('Schedule cancelled');
      fetchSchedules();
    } catch {
      toast.error('Failed to cancel schedule');
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <FiCalendar /> Scheduled Reels
      </h2>

      {loading ? (
        <div className="text-center py-20 text-gray-500">Loading...</div>
      ) : reels.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <FiClock className="mx-auto text-4xl mb-3" />
          <p>No scheduled reels</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reels.map((reel) => (
            <div
              key={reel.id}
              className="flex items-center gap-4 bg-[#1a1a1a] rounded-xl p-4 border border-gray-800"
            >
              <div className="w-16 h-16 rounded-lg overflow-hidden bg-black flex-shrink-0">
                {reel.thumbnailUrl ? (
                  <img
                    src={reel.thumbnailUrl}
                    alt=""
                    className="w-full h-full object-cover"
                    crossOrigin="anonymous"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-600 text-xs">
                    No img
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{reel.originalFileName}</p>
                {reel.caption && (
                  <p className="text-sm text-gray-500 truncate">{reel.caption}</p>
                )}
                <p className="text-sm text-purple-400 flex items-center gap-1 mt-1">
                  <FiClock size={12} />
                  {new Date(reel.schedule?.scheduledTime).toLocaleString()}
                </p>
              </div>

              <button
                onClick={() => handleCancel(reel.id)}
                className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                title="Cancel schedule"
              >
                <FiTrash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
