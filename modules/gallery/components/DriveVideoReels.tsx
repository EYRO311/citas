'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { DriveVideoItem } from '@/types/driveVideoGallery';

interface DriveVideoReelsProps {
  videos: DriveVideoItem[];
  startId?: string | null;
  onClose: () => void;
}

// A diferencia de ReelsFeed (video real, controlable por JS), estos videos viven en
// un iframe de Drive: no hay autoplay ni mute programático al deslizar, así que cada
// uno se reproduce con un toque y se "pausa" al salir de vista desmontando el iframe.
function ReelItem({ video, active }: { video: DriveVideoItem; active: boolean }) {
  const [playing, setPlaying] = useState(false);
  const [iframeReady, setIframeReady] = useState(false);

  useEffect(() => {
    if (!active && playing) {
      setPlaying(false);
      setIframeReady(false);
    }
  }, [active, playing]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {playing && (
        <iframe
          src={`https://drive.google.com/file/d/${video.id}/preview`}
          allow="autoplay; fullscreen"
          allowFullScreen
          onLoad={() => setIframeReady(true)}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
        />
      )}

      {(!playing || !iframeReady) &&
        (playing ? (
          <div
            aria-live="polite"
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              background: '#000',
              color: '#fff',
              fontSize: '0.9rem',
            }}
          >
            <span className="drive-video-spinner" aria-hidden="true" />
            <span>Cargando video…</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Reproducir ${video.name}`}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              background: '#000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {video.thumbnailLink ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={video.thumbnailLink}
                alt=""
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }}
              />
            ) : null}
            <span
              style={{
                position: 'relative',
                zIndex: 1,
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.18)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
              }}
            >
              ▶
            </span>
          </button>
        ))}

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          padding: '32px 20px 28px',
          background: 'linear-gradient(to top, rgba(0,0,0,0.75), transparent)',
          color: '#fff',
          pointerEvents: 'none',
        }}
      >
        <h3 style={{ fontSize: '1.05rem' }}>{video.name}</h3>
      </div>
    </div>
  );
}

export default function DriveVideoReels({ videos, startId, onClose }: DriveVideoReelsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const [activeId, setActiveId] = useState<string | null>(startId ?? null);

  useLayoutEffect(() => {
    if (!startId) return;
    const el = itemRefs.current.get(startId);
    el?.scrollIntoView({ behavior: 'auto', block: 'start' });
  }, [startId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > 0.6) {
            const id = entry.target.getAttribute('data-video-id');
            if (id) setActiveId(id);
          }
        }
      },
      { root: container, threshold: [0, 0.6, 1] }
    );

    itemRefs.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [videos]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#000',
        zIndex: 1000,
      }}
    >
      <button
        type="button"
        aria-label="Cerrar Reels"
        onClick={onClose}
        style={{
          position: 'absolute',
          top: 16,
          right: 16,
          zIndex: 10,
          width: 40,
          height: 40,
          borderRadius: '50%',
          border: 'none',
          background: 'rgba(0,0,0,0.5)',
          color: '#fff',
          fontSize: 20,
          cursor: 'pointer',
        }}
      >
        ✕
      </button>

      <div
        ref={containerRef}
        style={{
          height: '100%',
          overflowY: 'auto',
          scrollSnapType: 'y mandatory',
          scrollBehavior: 'smooth',
        }}
      >
        {videos.map((video) => (
          <div
            key={video.id}
            data-video-id={video.id}
            ref={(el) => {
              if (el) itemRefs.current.set(video.id, el);
              else itemRefs.current.delete(video.id);
            }}
            style={{
              height: '100%',
              scrollSnapAlign: 'start',
              scrollSnapStop: 'always',
              position: 'relative',
            }}
          >
            <ReelItem video={video} active={activeId === video.id} />
          </div>
        ))}
      </div>
    </div>
  );
}
