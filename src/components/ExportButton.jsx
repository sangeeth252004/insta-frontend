import { FiLoader } from 'react-icons/fi';
import { useFFmpeg } from '../hooks/useFFmpeg';
import { uploadToCloudinary, updateReel } from '../services/api';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function ExportButton({ reel, overlays }) {
  const { loaded, loading, load, progress, processing, processVideo } = useFFmpeg();
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const hasOverlays = overlays.texts.length > 0 || overlays.logos.length > 0;

  const handleExport = async () => {
    try {
      if (!loaded) {
        toast.loading('Loading FFmpeg...', { id: 'ffmpeg-load' });
        await load();
        toast.dismiss('ffmpeg-load');
      }

      toast.loading('Processing video...', { id: 'ffmpeg-process' });
      const fontUrl = '/fonts/Roboto-Bold.ttf';
      const blob = await processVideo(reel.cloudinaryUrl, overlays, fontUrl);
      toast.dismiss('ffmpeg-process');

      // Upload processed video
      setUploading(true);
      toast.loading('Uploading processed video...', { id: 'ffmpeg-upload' });

      const file = new File([blob], `edited-${reel.originalFileName}`, {
        type: 'video/mp4',
      });

      const cloudData = await uploadToCloudinary(file, (p) => setUploadProgress(p));

      await updateReel(reel.id, {
        editedCloudinaryUrl: cloudData.cloudinaryUrl,
        editedCloudinaryPublicId: cloudData.publicId,
        status: 'edited',
        overlays,
      });

      toast.dismiss('ffmpeg-upload');
      toast.success('Video exported and uploaded!');
      setUploading(false);
    } catch (err) {
      toast.dismiss();
      toast.error(`Export failed: ${err.message}`);
      setUploading(false);
    }
  };

  const isWorking = loading || processing || uploading;

  return (
    <div className="space-y-3">
      <button
        onClick={handleExport}
        disabled={isWorking || !hasOverlays}
        className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
      >
        {isWorking ? (
          <>
            <FiLoader className="animate-spin" />
            {loading
              ? 'Loading FFmpeg...'
              : processing
                ? `Processing ${progress}%`
                : `Uploading ${uploadProgress}%`}
          </>
        ) : (
          'Export & Upload'
        )}
      </button>

      {!hasOverlays && (
        <p className="text-xs text-gray-500 text-center">
          Add at least one text or logo overlay to export
        </p>
      )}

      {processing && (
        <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}
