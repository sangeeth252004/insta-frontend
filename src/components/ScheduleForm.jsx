import { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { scheduleReel } from '../services/api';
import toast from 'react-hot-toast';
import { FiCalendar } from 'react-icons/fi';

export default function ScheduleForm({ reel, onScheduled }) {
  const [date, setDate] = useState(new Date(Date.now() + 3600000)); // 1 hour from now
  const [caption, setCaption] = useState(reel.caption || '');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (date <= new Date()) {
      toast.error('Schedule time must be in the future');
      return;
    }

    setSubmitting(true);
    try {
      await scheduleReel({
        reelId: reel.id,
        scheduledTime: date.toISOString(),
        caption,
      });
      toast.success('Reel scheduled!');
      if (onScheduled) onScheduled();
    } catch (err) {
      toast.error(`Failed to schedule: ${err.message}`);
    }
    setSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">Caption</label>
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          rows={4}
          placeholder="Write your caption here... #hashtags @mentions"
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500 resize-none"
          maxLength={2200}
        />
        <p className="text-xs text-gray-500 mt-1">{caption.length}/2200</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Schedule Date & Time
        </label>
        <DatePicker
          selected={date}
          onChange={setDate}
          showTimeSelect
          timeIntervals={15}
          dateFormat="MMMM d, yyyy h:mm aa"
          minDate={new Date()}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2"
      >
        <FiCalendar />
        {submitting ? 'Scheduling...' : 'Schedule Reel'}
      </button>
    </form>
  );
}
