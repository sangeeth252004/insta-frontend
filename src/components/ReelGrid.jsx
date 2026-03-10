import ReelCard from './ReelCard';

export default function ReelGrid({ reels, onDelete, onPublish, onReset }) {
  if (reels.length === 0) {
    return (
      <div className="text-center py-20 text-gray-500">
        <p className="text-lg">No reels found</p>
        <p className="text-sm mt-1">Upload some reels to get started</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {reels.map((reel) => (
        <ReelCard
          key={reel.id}
          reel={reel}
          onDelete={onDelete}
          onPublish={onPublish}
          onReset={onReset}
        />
      ))}
    </div>
  );
}
