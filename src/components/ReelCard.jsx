import { useNavigate } from 'react-router-dom';
import { FiEdit, FiCalendar, FiTrash2, FiSend, FiClock, FiCheck, FiX, FiLoader, FiRefreshCw } from 'react-icons/fi';

const statusColors = {
  uploaded: 'bg-blue-500/20 text-blue-400',
  edited: 'bg-yellow-500/20 text-yellow-400',
  scheduled: 'bg-purple-500/20 text-purple-400',
  publishing: 'bg-orange-500/20 text-orange-400',
  posted: 'bg-green-500/20 text-green-400',
  failed: 'bg-red-500/20 text-red-400',
};

const statusIcons = {
  uploaded: FiClock,
  edited: FiEdit,
  scheduled: FiCalendar,
  publishing: FiLoader,
  posted: FiCheck,
  failed: FiX,
};

export default function ReelCard({ reel, onDelete, onPublish, onReset }) {
  const navigate = useNavigate();
  const StatusIcon = statusIcons[reel.status] || FiClock;

  return (
    <div className="bg-[#1a1a1a] rounded-xl overflow-hidden border border-gray-800 hover:border-gray-700 transition-colors group">
      {/* Thumbnail */}
      <div className="relative aspect-[9/16] max-h-64 bg-black overflow-hidden">
        {reel.thumbnailUrl ? (
          <img
            src={reel.thumbnailUrl}
            alt={reel.originalFileName}
            className="w-full h-full object-cover"
            crossOrigin="anonymous"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-600">
            No thumbnail
          </div>
        )}

        {/* Status badge */}
        <div
          className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${
            statusColors[reel.status]
          }`}
        >
          <StatusIcon size={12} className={reel.status === 'publishing' ? 'animate-spin' : ''} />
          {reel.status}
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="text-sm font-medium truncate" title={reel.originalFileName}>
          {reel.originalFileName}
        </p>
        {reel.caption && (
          <p className="text-xs text-gray-500 truncate mt-1">{reel.caption}</p>
        )}
        {reel.schedule?.scheduledTime && (
          <p className="text-xs text-purple-400 mt-1">
            {new Date(reel.schedule.scheduledTime).toLocaleString()}
          </p>
        )}
        {reel.failReason && (
          <p className="text-xs text-red-400 mt-1 truncate" title={reel.failReason}>
            {reel.failReason}
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-2 mt-3">
          {['uploaded', 'edited', 'failed'].includes(reel.status) && (
            <button
              onClick={() => navigate(`/editor/${reel.id}`)}
              className="flex-1 py-1.5 text-xs bg-white/5 hover:bg-white/10 rounded-lg transition-colors flex items-center justify-center gap-1"
            >
              <FiEdit size={12} /> Edit
            </button>
          )}
          {['uploaded', 'edited', 'failed'].includes(reel.status) && (
            <button
              onClick={() => navigate(`/schedule/${reel.id}`)}
              className="flex-1 py-1.5 text-xs bg-white/5 hover:bg-white/10 rounded-lg transition-colors flex items-center justify-center gap-1"
            >
              <FiCalendar size={12} /> Schedule
            </button>
          )}
          {['uploaded', 'edited'].includes(reel.status) && (
            <button
              onClick={() => onPublish(reel.id)}
              className="flex-1 py-1.5 text-xs bg-purple-600/20 hover:bg-purple-600/30 text-purple-400 rounded-lg transition-colors flex items-center justify-center gap-1"
            >
              <FiSend size={12} /> Post
            </button>
          )}
          {['failed', 'publishing'].includes(reel.status) && (
            <button
              onClick={() => onReset(reel.id)}
              className="flex-1 py-1.5 text-xs bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 rounded-lg transition-colors flex items-center justify-center gap-1"
              title="Reset to edited state"
            >
              <FiRefreshCw size={12} /> Reset
            </button>
          )}
          <button
            onClick={() => onDelete(reel.id)}
            className="py-1.5 px-2 text-xs bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 rounded-lg transition-colors"
          >
            <FiTrash2 size={12} />
          </button>
        </div>
      </div>
    </div>
  );
}
