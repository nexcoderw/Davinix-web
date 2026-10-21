"use client";

import { useEffect, useRef, useState } from "react";

export function HlsVideo({
  source,
  title,
  poster,
  onProgress,
}: {
  source: string;
  title: string;
  poster?: string;
  onProgress?: (positionSeconds: number, durationSeconds: number) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [unsupported, setUnsupported] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let disposed = false;
    let destroy: () => void = () => undefined;

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = source;
      return () => {
        video.removeAttribute("src");
        video.load();
      };
    }

    void import("hls.js").then(({ default: Hls }) => {
      if (disposed) return;
      if (!Hls.isSupported()) {
        setUnsupported(true);
        return;
      }
      const hls = new Hls({ enableWorker: true });
      hls.loadSource(source);
      hls.attachMedia(video);
      destroy = () => hls.destroy();
    });

    return () => {
      disposed = true;
      destroy();
    };
  }, [source]);

  if (unsupported)
    return (
      <div className="player-message" role="alert">
        This browser cannot play the available HLS stream.
      </div>
    );
  return (
    <video
      ref={videoRef}
      className="video-player"
      controls
      playsInline
      poster={poster || undefined}
      aria-label={`${title} video player`}
      onPause={(event) =>
        onProgress?.(
          event.currentTarget.currentTime,
          event.currentTarget.duration,
        )
      }
      onEnded={(event) =>
        onProgress?.(event.currentTarget.duration, event.currentTarget.duration)
      }
      onTimeUpdate={(event) =>
        onProgress?.(
          event.currentTarget.currentTime,
          event.currentTarget.duration,
        )
      }
    />
  );
}
