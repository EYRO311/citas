'use client';

import { useEffect, useState } from 'react';
import type { DriveVideoItem } from '@/types/driveVideoGallery';
import { fetchDriveVideos } from '../data/driveVideosApiClient';
import DriveVideoReels from './DriveVideoReels';

function VideoCard({ video, onExpand }: { video: DriveVideoItem; onExpand: () => void }) {
  const [playing, setPlaying] = useState(false);
  const [iframeReady, setIframeReady] = useState(false);

  return (
    <div className="drive-video-card">
      <div className="drive-video-frame">
        <button
          type="button"
          className="drive-video-expand-btn"
          onClick={onExpand}
          aria-label={`Ver ${video.name} en pantalla completa`}
        >
          ⛶
        </button>
        {playing && (
          <iframe
            src={`https://drive.google.com/file/d/${video.id}/preview`}
            allow="autoplay; fullscreen"
            allowFullScreen
            onLoad={() => setIframeReady(true)}
          />
        )}
        {/* El embed de Drive puede tardar varios segundos en conectar: se deja la miniatura
            + spinner encima para que no se vea como una caja gris rota mientras carga. */}
        {(!playing || !iframeReady) &&
          (playing ? (
            <div className="drive-video-loading" aria-live="polite">
              <span className="drive-video-spinner" aria-hidden="true" />
              <span>Cargando video…</span>
            </div>
          ) : (
            <button
              type="button"
              className="drive-video-play-btn"
              onClick={() => setPlaying(true)}
              aria-label={`Reproducir ${video.name}`}
            >
              {video.thumbnailLink ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={video.thumbnailLink} alt="" />
              ) : (
                <div className="drive-video-placeholder" />
              )}
              <span className="drive-video-play-icon">▶</span>
            </button>
          ))}
      </div>
      <p className="drive-video-name">{video.name}</p>
    </div>
  );
}

export default function DriveVideoGallery() {
  const [videos, setVideos] = useState<DriveVideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();
  const [reelsStartId, setReelsStartId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchDriveVideos().then((res) => {
      if (cancelled) return;
      setVideos(res.videos);
      setError(res.error);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <p className="drive-video-status">Cargando videos...</p>;
  }

  if (error) {
    return <p className="drive-video-status drive-video-status-error">No se pudieron cargar los videos ahora. Intenta de nuevo más tarde.</p>;
  }

  if (videos.length === 0) {
    return <p className="drive-video-status">Todavía no hay videos en la carpeta.</p>;
  }

  return (
    <>
      <div className="drive-video-actions">
        <button type="button" className="btn-primary" style={{ background: '#111827' }} onClick={() => setReelsStartId(videos[0].id)}>
          <span>🎬 Ver como Reels</span>
        </button>
      </div>
      <div className="drive-video-grid">
        {videos.map((video) => (
          <VideoCard key={video.id} video={video} onExpand={() => setReelsStartId(video.id)} />
        ))}
      </div>
      {reelsStartId && <DriveVideoReels videos={videos} startId={reelsStartId} onClose={() => setReelsStartId(null)} />}
    </>
  );
}
