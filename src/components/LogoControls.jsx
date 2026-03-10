import { useRef } from 'react';

export default function LogoControls({ logos, onUpdate, onAdd, onRemove }) {
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      onAdd(ev.target.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">Logo Overlays</h3>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="px-3 py-1 text-xs bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
        >
          + Add Logo
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {logos.map((logo, i) => (
        <div key={i} className="bg-[#0f0f0f] rounded-lg p-3 space-y-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <img
                src={logo.imageDataUrl}
                alt="Logo preview"
                className="w-8 h-8 object-contain rounded"
              />
              <span className="text-xs text-gray-400">Logo #{i + 1}</span>
            </div>
            <button
              onClick={() => onRemove(i)}
              className="text-xs text-red-400 hover:text-red-300"
            >
              Remove
            </button>
          </div>

          <div>
            <label className="text-xs text-gray-500">Width: {logo.width}px</label>
            <input
              type="range"
              min="20"
              max="300"
              value={logo.width}
              onChange={(e) => {
                const w = parseInt(e.target.value);
                const ratio = logo.height / logo.width;
                onUpdate(i, { ...logo, width: w, height: Math.round(w * ratio) });
              }}
              className="w-full accent-purple-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-gray-500">Start (sec)</label>
              <input
                type="number"
                min="0"
                value={logo.startTime}
                onChange={(e) =>
                  onUpdate(i, { ...logo, startTime: parseFloat(e.target.value) || 0 })
                }
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-purple-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">End (sec)</label>
              <input
                type="number"
                min="0"
                value={logo.endTime ?? ''}
                onChange={(e) =>
                  onUpdate(i, {
                    ...logo,
                    endTime: e.target.value ? parseFloat(e.target.value) : null,
                  })
                }
                placeholder="End of video"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
