import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { FiUploadCloud, FiX, FiCheck, FiLoader } from 'react-icons/fi';
import { validateFiles } from '../utils/validators';
import { uploadToCloudinary, createReel } from '../services/api';
import toast from 'react-hot-toast';

export default function DropZone({ onUploadComplete }) {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [fileProgress, setFileProgress] = useState({});

  const onDrop = useCallback((acceptedFiles) => {
    const errors = validateFiles(acceptedFiles);
    if (errors.length > 0) {
      errors.forEach((e) => toast.error(e));
      return;
    }
    setFiles((prev) => [...prev, ...acceptedFiles].slice(0, 100));
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'video/mp4': ['.mp4'], 'video/quicktime': ['.mov'], 'video/webm': ['.webm'] },
    maxFiles: 100,
  });

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadAll = async () => {
    if (files.length === 0) return;
    setUploading(true);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const key = file.name + i;

      setFileProgress((prev) => ({ ...prev, [key]: { status: 'uploading', percent: 0 } }));

      try {
        const cloudData = await uploadToCloudinary(file, (percent) => {
          setFileProgress((prev) => ({ ...prev, [key]: { status: 'uploading', percent } }));
        });

        await createReel({
          originalFileName: file.name,
          cloudinaryUrl: cloudData.cloudinaryUrl,
          publicId: cloudData.publicId,
          thumbnailUrl: cloudData.thumbnailUrl,
          duration: cloudData.duration,
          width: cloudData.width,
          height: cloudData.height,
        });

        setFileProgress((prev) => ({ ...prev, [key]: { status: 'done', percent: 100 } }));
      } catch (err) {
        setFileProgress((prev) => ({
          ...prev,
          [key]: { status: 'error', percent: 0, error: err.message },
        }));
        toast.error(`Failed to upload ${file.name}`);
      }
    }

    setUploading(false);
    toast.success('Upload complete!');
    if (onUploadComplete) onUploadComplete();
  };

  return (
    <div>
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
          isDragActive
            ? 'border-purple-500 bg-purple-500/10'
            : 'border-gray-600 hover:border-gray-500 bg-[#1a1a1a]'
        }`}
      >
        <input {...getInputProps()} />
        <FiUploadCloud className="mx-auto text-5xl text-gray-400 mb-4" />
        <p className="text-lg text-gray-300">
          {isDragActive
            ? 'Drop your reels here...'
            : 'Drag & drop reels here, or click to browse'}
        </p>
        <p className="text-sm text-gray-500 mt-2">
          MP4, MOV, WebM - Max 100MB each - Up to 100 files
        </p>
      </div>

      {files.length > 0 && (
        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">{files.length} file(s) selected</h3>
            <button
              onClick={uploadAll}
              disabled={uploading}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-lg font-medium transition-colors"
            >
              {uploading ? 'Uploading...' : 'Upload All'}
            </button>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {files.map((file, i) => {
              const key = file.name + i;
              const prog = fileProgress[key];
              return (
                <div
                  key={key}
                  className="flex items-center gap-3 bg-[#1a1a1a] rounded-lg p-3"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{file.name}</p>
                    <p className="text-xs text-gray-500">
                      {(file.size / (1024 * 1024)).toFixed(1)} MB
                    </p>
                    {prog && prog.status === 'uploading' && (
                      <div className="mt-1 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-purple-500 transition-all duration-300"
                          style={{ width: `${prog.percent}%` }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex-shrink-0">
                    {!prog && (
                      <button
                        onClick={() => removeFile(i)}
                        className="p-1 text-gray-500 hover:text-red-400"
                      >
                        <FiX />
                      </button>
                    )}
                    {prog?.status === 'uploading' && (
                      <FiLoader className="animate-spin text-purple-400" />
                    )}
                    {prog?.status === 'done' && <FiCheck className="text-green-400" />}
                    {prog?.status === 'error' && <FiX className="text-red-400" />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
