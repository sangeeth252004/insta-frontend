import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getReel } from '../services/api';
import ScheduleForm from '../components/ScheduleForm';
import toast from 'react-hot-toast';
import { FiArrowLeft } from 'react-icons/fi';

export default function SchedulePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reel, setReel] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await getReel(id);
        setReel(data);
      } catch {
        toast.error('Failed to load reel');
        navigate('/');
      }
      setLoading(false);
    })();
  }, [id]);

  if (loading) {
    return <div className="text-center py-20 text-gray-500">Loading...</div>;
  }

  if (!reel) return null;

  return (
    <div className="max-w-xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/')}
          className="p-2 hover:bg-white/5 rounded-lg transition-colors"
        >
          <FiArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-bold">Schedule Reel</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Preview */}
        <div className="bg-black rounded-xl overflow-hidden">
          <video
            src={reel.editedCloudinaryUrl || reel.cloudinaryUrl}
            controls
            className="w-full"
            crossOrigin="anonymous"
          />
          <div className="p-3">
            <p className="text-sm font-medium truncate">{reel.originalFileName}</p>
            <p className="text-xs text-gray-500 capitalize">Status: {reel.status}</p>
          </div>
        </div>

        {/* Schedule Form */}
        <div className="bg-[#1a1a1a] rounded-xl p-4 border border-gray-800">
          <ScheduleForm reel={reel} onScheduled={() => navigate('/')} />
        </div>
      </div>
    </div>
  );
}
