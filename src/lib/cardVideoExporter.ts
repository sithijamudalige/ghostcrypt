"use client";

import { WishCardData } from "@/lib/wishCardCodec";
import { createHolidayChimesStream } from "@/lib/christmasAudio";

const THEME_PALETTE: Record<
  string,
  { bgTop: string; bgBottom: string; accent: string; badge: string }
> = {
  cyberpunk: {
    bgTop: "#050b14",
    bgBottom: "#032d3d",
    accent: "#00e5ff",
    badge: "CYBERPUNK 3D NEW YEAR 2027",
  },
  snowy: {
    bgTop: "#091226",
    bgBottom: "#162a52",
    accent: "#38bdf8",
    badge: "3D MIDNIGHT COUNTDOWN 2027",
  },
  golden: {
    bgTop: "#140e03",
    bgBottom: "#3d2907",
    accent: "#fbbf24",
    badge: "3D ROYAL GOLDEN 2027",
  },
  cozy: {
    bgTop: "#1f0808",
    bgBottom: "#4a1515",
    accent: "#f87171",
    badge: "3D 2027 CHAMPAGNE TOAST",
  },
  p_aurora: {
    bgTop: "#110e2e",
    bgBottom: "#4c1d95",
    accent: "#c084fc",
    badge: "VIP HOLOGRAPHIC AURORA 2027",
  },
  p_galaxy: {
    bgTop: "#05051a",
    bgBottom: "#1e1b4b",
    accent: "#818cf8",
    badge: "VIP COSMIC GALAXY 2027",
  },
  p_snowglobe: {
    bgTop: "#042f2e",
    bgBottom: "#155e75",
    accent: "#67e8f9",
    badge: "VIP CRYSTAL DOME 2027",
  },
  p_fireworks: {
    bgTop: "#2d0b2e",
    bgBottom: "#701a75",
    accent: "#f43f5e",
    badge: "VIP NEW YEAR FIREWORKS 2027",
  },
};

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export async function recordWishCardVideo(
  webglCanvas: HTMLCanvasElement,
  card: WishCardData,
  onProgress?: (secondsLeft: number) => void
): Promise<void> {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") {
    throw new Error("Video recording is not supported in this browser.");
  }

  const width = 1080;
  const height = 1080;
  const durationMs = 8000;
  const fps = 30;

  const offscreen = document.createElement("canvas");
  offscreen.width = width;
  offscreen.height = height;
  const ctx = offscreen.getContext("2d");
  if (!ctx) {
    throw new Error("Could not initialize 2D canvas context.");
  }

  const palette = THEME_PALETTE[card.theme] || THEME_PALETTE.cyberpunk;

  const videoStream = offscreen.captureStream(fps);
  const chimes = card.music !== false ? createHolidayChimesStream() : { stream: null, stop: () => {} };

  const tracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];
  if (chimes.stream) {
    tracks.push(...chimes.stream.getAudioTracks());
  }
  const combinedStream = new MediaStream(tracks);

  const mimeCandidates = chimes.stream
    ? [
        "video/mp4",
        "video/webm;codecs=vp9,opus",
        "video/webm;codecs=vp8,opus",
        "video/webm",
      ]
    : [
        "video/mp4",
        "video/webm;codecs=vp9",
        "video/webm;codecs=vp8",
        "video/webm",
      ];
  const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
  const ext = mimeType.includes("mp4") ? "mp4" : "webm";

  const recorder = mimeType
    ? new MediaRecorder(combinedStream, {
        mimeType,
        videoBitsPerSecond: 3_500_000,
        audioBitsPerSecond: 128_000,
      })
    : new MediaRecorder(combinedStream, {
        videoBitsPerSecond: 3_500_000,
        audioBitsPerSecond: 128_000,
      });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  return new Promise<void>((resolve, reject) => {
    let rafId = 0;
    const startTime = performance.now();

    recorder.onerror = () => {
      cancelAnimationFrame(rafId);
      chimes.stop();
      reject(new Error("Failed while recording card video."));
    };

    recorder.onstop = () => {
      cancelAnimationFrame(rafId);
      chimes.stop();
      const blob = new Blob(chunks, { type: mimeType || "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const safeTo = (card.to || "Friend").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 24);
      a.href = url;
      a.download = `NETCAD_New_Year_2027_Card_${safeTo}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      resolve();
    };

    const drawFrame = (now: number) => {
      const elapsed = now - startTime;
      const secsLeft = Math.max(0, Math.ceil((durationMs - elapsed) / 1000));
      if (onProgress) onProgress(secsLeft);

      // 1. Background Gradient
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, palette.bgTop);
      grad.addColorStop(1, palette.bgBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // 2. Header Badge & Title
      ctx.textAlign = "center";
      ctx.fillStyle = palette.accent;
      ctx.font = "bold 24px sans-serif";
      ctx.fillText(palette.badge, width / 2, 68);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 46px sans-serif";
      ctx.fillText(`Happy New Year 2027, ${card.to}!`, width / 2, 134);

      // 3. 3D Three.js Canvas Frame
      const boxX = 115;
      const boxY = 165;
      const boxW = 850;
      const boxH = 490;

      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 24);
      ctx.fill();
      ctx.stroke();
      ctx.clip();

      if (webglCanvas.width > 0 && webglCanvas.height > 0) {
        const scale = Math.min(boxW / webglCanvas.width, boxH / webglCanvas.height);
        const dw = webglCanvas.width * scale;
        const dh = webglCanvas.height * scale;
        const dx = boxX + (boxW - dw) / 2;
        const dy = boxY + (boxH - dh) / 2;
        ctx.drawImage(webglCanvas, dx, dy, dw, dh);
      }
      ctx.restore();

      // 4. Message Card Box
      ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(90, 685, 900, 310, 22);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.font = "28px sans-serif";
      const lines = wrapText(ctx, card.message, 820, 5);
      lines.forEach((line, idx) => {
        ctx.fillText(line, width / 2, 745 + idx * 40);
      });

      ctx.fillStyle = palette.accent;
      ctx.font = "bold 32px sans-serif";
      ctx.fillText(`— ${card.from}`, width / 2, 960);

      // 5. Footer Watermark
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.font = "20px sans-serif";
      ctx.fillText("Created free at www.netcad.company/christmas", width / 2, 1040);

      if (elapsed < durationMs) {
        rafId = requestAnimationFrame(drawFrame);
      } else if (recorder.state === "recording") {
        recorder.stop();
      }
    };

    recorder.start(250);
    rafId = requestAnimationFrame(drawFrame);
  });
}
