import Draggable from 'react-draggable';
import { useRef } from 'react';

export default function LogoOverlay({ logo, index, onUpdate, onRemove }) {
  const nodeRef = useRef(null);

  const handleDragStop = (e, data) => {
    onUpdate(index, { ...logo, x: Math.round(data.x), y: Math.round(data.y) });
  };

  return (
    <Draggable
      nodeRef={nodeRef}
      position={{ x: logo.x, y: logo.y }}
      onStop={handleDragStop}
      bounds="parent"
    >
      <div ref={nodeRef} className="absolute cursor-move group pointer-events-auto">
        <img
          src={logo.imageDataUrl}
          alt="Logo"
          style={{ width: logo.width, height: logo.height }}
          draggable={false}
        />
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
