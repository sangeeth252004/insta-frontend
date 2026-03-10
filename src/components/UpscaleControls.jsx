import { useState } from 'react';
import { FiLoader, FiZoomIn } from 'react-icons/fi';
import { upscaleVideo, updateReel } from '../services/api';
import toast from 'react-hot-toast';

export default function UpscaleControls({ reel, onUpscaled }) {
  const [scale, setScale] = useState(2);
  const [processing, setProcessing] = useState(false);

  const handleUpscale = async () => {
    setProcessing(true);

    try {
      toast.loading('Upscaling video...', { id: 'upscale' });
      const result = await upscaleVideo(reel.id, scale);

      toast.dismiss('upscale');
      toast.success(
        `Video upscaled! ${result.originalResolution} → ${result.upscaledResolution}`
      );

      if (onUpscaled) {
        onUpscaled({
          ...reel,
          upscaledCloudinaryUrl: result.cloudinaryUrl,
          upscaleSettings: {
            scale,
            originalResolution: result.originalResolution,
            upscaledResolution: result.upscaledResolution,
          },
        });
      }
    } catch (err) {
      toast.dismiss('upscale');
      toast.error(`Upscale failed: ${err.response?.data?.error || err.message}`);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <FiZoomIn size={16} className="text-purple-400" />
        <h3 className="font-semibold text-sm">Upscale Video</h3>
      </div>

      <div className="bg-[#0f0f0f] rounded-lg p-3 space-y-3">
        {/* Scale factor */}
        <div>
          <label className="text-xs text-gray-500">Scale Factor</label>
          <div className="flex gap-2 mt-1">
            {[2, 3, 4].map((s) => (
              <button
                key={s}
                onClick={() => setScale(s)}
                disabled={processing}
                className={`flex-1 py-1.5 text-sm rounded-lg transition-colors ${
                  scale === s
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        {/* Upscale button */}
        <button
          onClick={handleUpscale}
          disabled={processing}
          className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2"
        >
          {processing ? (
            <>
              <FiLoader className="animate-spin" />
              Upscaling...
            </>
          ) : (
            <>
              <FiZoomIn size={14} />
              Upscale Video
            </>
          )}
        </button>

        {/* Upscaled indicator */}
        {reel.upscaledCloudinaryUrl && !processing && (
          <p className="text-xs text-green-400 text-center">
            Video has been upscaled
            {reel.upscaleSettings?.upscaledResolution &&
              ` to ${reel.upscaleSettings.upscaledResolution}`}
          </p>
        )}

        <p className="text-xs text-gray-600">
          Upscales video resolution using cloud processing. No additional software required.
        </p>
      </div>
    </div>
  );
}
