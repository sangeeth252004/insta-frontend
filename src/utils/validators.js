const ALLOWED_TYPES = ['video/mp4', 'video/quicktime', 'video/webm'];
const MAX_SIZE = 100 * 1024 * 1024; // 100MB
const MAX_FILES = 100;

export function validateFiles(files) {
  const errors = [];

  if (files.length > MAX_FILES) {
    errors.push(`Maximum ${MAX_FILES} files allowed. You selected ${files.length}.`);
  }

  files.forEach((file) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      errors.push(`${file.name}: Invalid type. Only MP4, MOV, WebM allowed.`);
    }
    if (file.size > MAX_SIZE) {
      errors.push(`${file.name}: File too large. Max 100MB.`);
    }
  });

  return errors;
}
