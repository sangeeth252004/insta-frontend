import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getReel, updateReel } from '../services/api';
import TextOverlay from '../components/TextOverlay';
import LogoOverlay from '../components/LogoOverlay';
import TextControls from '../components/TextControls';
import LogoControls from '../components/LogoControls';
import ExportButton from '../components/ExportButton';
import UpscaleControls from '../components/UpscaleControls';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiSave } from 'react-icons/fi';

export default function EditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reel, setReel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [texts, setTexts] = useState([]);
  const [logos, setLogos] = useState([]);
  const videoRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await getReel(id);
        setReel(data);
        if (data.overlays) {
          setTexts(data.overlays.texts || []);
          setLogos(data.overlays.logos || []);
        }
      } catch {
        toast.error('Failed to load reel');
        navigate('/');
      }
      setLoading(false);
    })();
  }, [id]);

  const addText = () => {
    setTexts((prev) => [
      ...prev,
      {
        content: 'New Text',
        x: 50,
        y: 50,
        fontSize: 32,
        fontFamily: 'Arial',
        color: '#ffffff',
        startTime: 0,
        endTime: null,
      },
    ]);
  };

  const updateText = (index, updated) => {
    setTexts((prev) => prev.map((t, i) => (i === index ? updated : t)));
  };

  const removeText = (index) => {
    setTexts((prev) => prev.filter((_, i) => i !== index));
  };

  const addLogo = (imageDataUrl) => {
    setLogos((prev) => [
      ...prev,
      {
        imageDataUrl,
        x: 20,
        y: 20,
        width: 80,
        height: 80,
        startTime: 0,
        endTime: null,
      },
    ]);
  };

  const updateLogo = (index, updated) => {
    setLogos((prev) => prev.map((l, i) => (i === index ? updated : l)));
  };

  const removeLogo = (index) => {
    setLogos((prev) => prev.filter((_, i) => i !== index));
  };

  const saveDraft = async () => {
    try {
      await updateReel(reel.id, { overlays: { texts, logos } });
      toast.success('Draft saved');
    } catch {
      toast.error('Failed to save');
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-gray-500">Loading editor...</div>;
  }

  // Force Cloudinary to serve browser-compatible H.264 MP4
  const rawVideoUrl = reel
    ? reel.upscaledCloudinaryUrl || reel.editedCloudinaryUrl || reel.cloudinaryUrl
    : null;
  const videoSrc = rawVideoUrl || '';

  if (!reel) return null;

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/')}
          className="p-2 hover:bg-white/5 rounded-lg transition-colors"
        >
          <FiArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-bold flex-1 truncate">{reel.originalFileName}</h2>
        <button
          onClick={saveDraft}
          className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors flex items-center gap-2 text-sm"
        >
          <FiSave size={14} /> Save Draft
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-6">
        {/* Video Preview - 9:16 reel ratio */}
        <div className="flex justify-center">
          <div
            className="bg-black rounded-xl overflow-hidden relative"
            style={{ width: '338px', height: '600px' }}
          >
            <video
              ref={videoRef}
              src={videoSrc}
              controls
              playsInline
              className="w-full h-full object-contain"
            />

            {/* Overlay layer - pointer-events-none so video controls stay clickable */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="relative w-full h-full">
                {texts.map((text, i) => (
                  <TextOverlay
                    key={`text-${i}`}
                    text={text}
                    index={i}
                    onUpdate={updateText}
                    onRemove={removeText}
                  />
                ))}
                {logos.map((logo, i) => (
                  <LogoOverlay
                    key={`logo-${i}`}
                    logo={logo}
                    index={i}
                    onUpdate={updateLogo}
                    onRemove={removeLogo}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Controls Panel */}
        <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2">
          <TextControls
            texts={texts}
            onUpdate={updateText}
            onAdd={addText}
            onRemove={removeText}
          />

          <hr className="border-gray-800" />

          <LogoControls
            logos={logos}
            onUpdate={updateLogo}
            onAdd={addLogo}
            onRemove={removeLogo}
          />

          <hr className="border-gray-800" />

          <UpscaleControls
            reel={reel}
            onUpscaled={(updatedReel) => setReel(updatedReel)}
          />

          <hr className="border-gray-800" />

          <ExportButton reel={reel} overlays={{ texts, logos }} />
        </div>
      </div>
    </div>
  );
}
