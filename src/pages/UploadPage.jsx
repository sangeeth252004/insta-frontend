import { useNavigate } from 'react-router-dom';
import DropZone from '../components/DropZone';

export default function UploadPage() {
  const navigate = useNavigate();

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Upload Reels</h2>
      <DropZone onUploadComplete={() => navigate('/')} />
    </div>
  );
}
