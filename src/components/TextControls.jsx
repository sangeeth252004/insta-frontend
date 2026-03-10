const FONTS = [
  'Arial',
  'Verdana',
  'Georgia',
  'Times New Roman',
  'Courier New',
  'Impact',
  'Comic Sans MS',
];

export default function TextControls({ texts, onUpdate, onAdd, onRemove }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">Text Overlays</h3>
        <button
          onClick={onAdd}
          className="px-3 py-1 text-xs bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
        >
          + Add Text
        </button>
      </div>

      {texts.map((text, i) => (
        <div key={i} className="bg-[#0f0f0f] rounded-lg p-3 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-400">Text #{i + 1}</span>
            <button
              onClick={() => onRemove(i)}
              className="text-xs text-red-400 hover:text-red-300"
            >
              Remove
            </button>
          </div>

          <input
            type="text"
            value={text.content}
            onChange={(e) => onUpdate(i, { ...text, content: e.target.value })}
            placeholder="Enter text..."
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
          />

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-gray-500">Font</label>
              <select
                value={text.fontFamily}
                onChange={(e) => onUpdate(i, { ...text, fontFamily: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-purple-500"
              >
                {FONTS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500">Color</label>
              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={text.color}
                  onChange={(e) => onUpdate(i, { ...text, color: e.target.value })}
                  className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
                />
                <span className="text-xs text-gray-400">{text.color}</span>
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-500">
              Font Size: {text.fontSize}px
            </label>
            <input
              type="range"
              min="12"
              max="120"
              value={text.fontSize}
              onChange={(e) =>
                onUpdate(i, { ...text, fontSize: parseInt(e.target.value) })
              }
              className="w-full accent-purple-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-gray-500">Start (sec)</label>
              <input
                type="number"
                min="0"
                value={text.startTime}
                onChange={(e) =>
                  onUpdate(i, { ...text, startTime: parseFloat(e.target.value) || 0 })
                }
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-purple-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">End (sec)</label>
              <input
                type="number"
                min="0"
                value={text.endTime ?? ''}
                onChange={(e) =>
                  onUpdate(i, {
                    ...text,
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
