import Draggable from 'react-draggable';
import { useRef } from 'react';

export default function TextOverlay({ text, index, videoRect, onUpdate, onRemove }) {
  const nodeRef = useRef(null);

  const handleDragStop = (e, data) => {
    onUpdate(index, { ...text, x: Math.round(data.x), y: Math.round(data.y) });
  };

  return (
    <Draggable
      nodeRef={nodeRef}
      position={{ x: text.x, y: text.y }}
      onStop={handleDragStop}
      bounds="parent"
    >
      <div
        ref={nodeRef}
        className="absolute cursor-move group pointer-events-auto"
        style={{
          fontSize: `${text.fontSize}px`,
          fontFamily: text.fontFamily,
          color: text.color,
          textShadow: '1px 1px 3px rgba(0,0,0,0.8)',
          whiteSpace: 'nowrap',
          userSelect: 'none',
        }}
      >
        {text.content || 'Sample Text'}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove(index);
          }}
          className="absolute -top-3 -right-3 w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
        >
          x
        </button>
      </div>
    </Draggable>
  );
}
