export function escapeFfmpegText(text) {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\\\'")
    .replace(/:/g, '\\:')
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]');
}

export function buildFFmpegArgs(overlays) {
  const inputs = ['-i', 'input.mp4'];
  const filterParts = [];
  let lastLabel = '0:v';
  let inputIndex = 1;

  // Add logo file inputs
  overlays.logos.forEach((_, i) => {
    inputs.push('-i', `logo${i}.png`);
  });

  // Text overlay filters
  overlays.texts.forEach((text, i) => {
    const outLabel = `vt${i}`;
    let filter = `[${lastLabel}]drawtext=fontfile=Roboto-Bold.ttf`;
    filter += `:text='${escapeFfmpegText(text.content)}'`;
    filter += `:x=${text.x}:y=${text.y}`;
    filter += `:fontsize=${text.fontSize}`;
    filter += `:fontcolor=${text.color}`;

    if (text.endTime != null) {
      filter += `:enable='between(t,${text.startTime || 0},${text.endTime})'`;
    }

    filter += `[${outLabel}]`;
    filterParts.push(filter);
    lastLabel = outLabel;
  });

  // Logo overlay filters
  overlays.logos.forEach((logo, i) => {
    const outLabel = `vl${i}`;
    const scaleLabel = `sl${i}`;

    // Scale logo
    filterParts.push(
      `[${inputIndex}:v]scale=${logo.width}:${logo.height}[${scaleLabel}]`
    );

    let filter = `[${lastLabel}][${scaleLabel}]overlay=${logo.x}:${logo.y}`;
    if (logo.endTime != null) {
      filter += `:enable='between(t,${logo.startTime || 0},${logo.endTime})'`;
    }
    filter += `[${outLabel}]`;
    filterParts.push(filter);
    lastLabel = outLabel;
    inputIndex++;
  });

  if (filterParts.length === 0) {
    // No overlays, just copy
    return ['-i', 'input.mp4', '-c', 'copy', 'output.mp4'];
  }

  return [
    ...inputs,
    '-filter_complex',
    filterParts.join(';'),
    '-map',
    `[${lastLabel}]`,
    '-map',
    '0:a?',
    '-c:a',
    'copy',
    '-preset',
    'ultrafast',
    'output.mp4',
  ];
}
