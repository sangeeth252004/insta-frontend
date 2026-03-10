import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Reels
export const getReels = (status) =>
  api.get('/reels', { params: status ? { status } : {} }).then((r) => r.data);

export const getReel = (id) => api.get(`/reels/${id}`).then((r) => r.data);

export const createReel = (data) => api.post('/reels', data).then((r) => r.data);

export const updateReel = (id, data) => api.put(`/reels/${id}`, data).then((r) => r.data);

export const deleteReel = (id) => api.delete(`/reels/${id}`).then((r) => r.data);

// Upload
export const uploadToCloudinary = (file, onProgress) => {
  const formData = new FormData();
  formData.append('video', file);
  return api
    .post('/upload/cloudinary', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      },
    })
    .then((r) => r.data);
};

// Schedule
export const getSchedules = () => api.get('/schedule').then((r) => r.data);

export const scheduleReel = (data) => api.post('/schedule', data).then((r) => r.data);

export const updateSchedule = (id, data) =>
  api.put(`/schedule/${id}`, data).then((r) => r.data);

export const cancelSchedule = (id) => api.delete(`/schedule/${id}`).then((r) => r.data);

// Instagram
export const getInstagramStatus = () =>
  api.get('/instagram/status').then((r) => r.data);

export const publishReel = (id) =>
  api.post(`/instagram/publish/${id}`).then((r) => r.data);

export const resetReel = (id) =>
  api.post(`/instagram/reset/${id}`).then((r) => r.data);

// Upscale
export const upscaleVideo = (reelId, scale = 2) =>
  api.post('/upscale', { reelId, scale }, { timeout: 300000 }).then((r) => r.data);

// Settings
export const getSettings = () => api.get('/settings').then((r) => r.data);

export const updateSettings = (data) =>
  api.put('/settings', data).then((r) => r.data);

export default api;
