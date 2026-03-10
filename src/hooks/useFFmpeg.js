import { useState, useRef, useCallback } from 'react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { toBlobURL } from '@ffmpeg/util';
import { buildFFmpegArgs } from '../utils/ffmpegHelpers';

export function useFFmpeg() {
  const ffmpegRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [processing, setProcessing] = useState(false);

  const load = useCallback(async () => {
    if (loaded || loading) return;
    setLoading(true);

    try {
      const ffmpeg = new FFmpeg();
      ffmpeg.on('log', ({ message }) => {
        console.log('[ffmpeg]', message);
      });
      ffmpeg.on('progress', ({ progress: p }) => {
        setProgress(Math.round(Math.max(0, Math.min(100, p * 100))));
      });

      const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';
      await ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
      });

      ffmpegRef.current = ffmpeg;
      setLoaded(true);
    } catch (err) {
      console.error('FFmpeg load error:', err);
      throw new Error('Failed to load FFmpeg: ' + (err.message || err));
    } finally {
      setLoading(false);
    }
  }, [loaded, loading]);

  const processVideo = useCallback(
    async (videoUrl, overlays, fontUrl) => {
      const ffmpeg = ffmpegRef.current;
      if (!ffmpeg) throw new Error('FFmpeg not loaded');

      setProcessing(true);
      setProgress(0);

      try {
        // Fetch video through backend proxy to avoid CORS issues
        const apiBase = import.meta.env.VITE_API_URL || '/api';
        const proxyUrl = `${apiBase}/upload/proxy?url=${encodeURIComponent(videoUrl)}`;
        const videoResponse = await fetch(proxyUrl);
        if (!videoResponse.ok) throw new Error('Failed to fetch video from server');
        const videoData = new Uint8Array(await videoResponse.arrayBuffer());
        await ffmpeg.writeFile('input.mp4', videoData);

        // Write font file from local public folder
        if (fontUrl && overlays.texts.length > 0) {
          const fontResponse = await fetch(fontUrl);
          if (!fontResponse.ok) throw new Error('Failed to load font file');
          const fontData = new Uint8Array(await fontResponse.arrayBuffer());
          await ffmpeg.writeFile('Roboto-Bold.ttf', fontData);
        }

        // Write logo files
        for (let i = 0; i < overlays.logos.length; i++) {
          const logoResponse = await fetch(overlays.logos[i].imageDataUrl);
          const logoData = new Uint8Array(await logoResponse.arrayBuffer());
          await ffmpeg.writeFile(`logo${i}.png`, logoData);
        }

        // Build and run FFmpeg command
        const args = buildFFmpegArgs(overlays);
        console.log('[ffmpeg] Running with args:', args.join(' '));
        const exitCode = await ffmpeg.exec(args);
        console.log('[ffmpeg] Exit code:', exitCode);

        if (exitCode !== 0) {
          throw new Error('FFmpeg processing failed (exit code: ' + exitCode + ')');
        }

        // Read output - data is Uint8Array in 0.12.x
        const data = await ffmpeg.readFile('output.mp4');
        const blob = new Blob([data], { type: 'video/mp4' });

        if (blob.size === 0) {
          throw new Error('FFmpeg produced an empty output file');
        }

        // Cleanup
        try {
          await ffmpeg.deleteFile('input.mp4');
          await ffmpeg.deleteFile('output.mp4');
          if (overlays.texts.length > 0) await ffmpeg.deleteFile('Roboto-Bold.ttf');
          for (let i = 0; i < overlays.logos.length; i++) {
            await ffmpeg.deleteFile(`logo${i}.png`);
          }
        } catch {
          // cleanup errors are not critical
        }

        return blob;
      } finally {
        setProcessing(false);
      }
    },
    []
  );

  return { loaded, loading, load, progress, processing, processVideo };
}
