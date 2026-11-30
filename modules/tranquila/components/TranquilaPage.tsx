'use client';

import type { TranquilaItem } from '@/types/tranquila';
import { useTranquila } from '../hooks/useTranquila';
import { isSafeUrl, linkLabel } from '@/modules/ideas/domain/links';
import { getSpotifyEmbed, getYouTubeEmbedUrl, isAudioFileUrl, isImageFileUrl, isVideoFileUrl } from '../domain/media';
import { Icon } from '@/shared/icons/Icon';
import PetalsCanvas from '@/modules/petals/components/PetalsCanvas';

function AudioCard({ item }: { item: TranquilaItem }) {
  const youtubeEmbed = getYouTubeEmbedUrl(item.link);
  const spotifyEmbed = getSpotifyEmbed(item.link);

  return (
    <div className="glass-panel tranquila-audio-card">
      <h4 className="idea-card-title">
        <Icon name="sparkle" className="ui-icon-gold" /> {item.text || 'Para tus oídos'}
      </h4>
      {youtubeEmbed ? (
        <div className="tranquila-embed-wrap">
          <iframe src={youtubeEmbed} title={item.text || 'Video'} allow="autoplay; encrypted-media" allowFullScreen loading="lazy" />
        </div>
      ) : spotifyEmbed ? (
        <iframe src={spotifyEmbed} title={item.text || 'Audio'} allow="encrypted-media" loading="lazy" style={{ borderRadius: 12 }} height={80} />
      ) : isAudioFileUrl(item.link) ? (
        <audio controls src={item.link} style={{ width: '100%' }} />
      ) : isSafeUrl(item.link) ? (
        <a href={item.link} target="_blank" rel="noopener noreferrer" className="btn-calendar">
          <Icon name="arrowRight" className="ui-icon-blue" /> {linkLabel(item.link as string)}
        </a>
      ) : null}
    </div>
  );
}

function PhotoCard({ item }: { item: TranquilaItem }) {
  const youtubeEmbed = getYouTubeEmbedUrl(item.link);

  return (
    <div className="glass-panel idea-card tranquila-photo-card">
      <div className="idea-card-image">
        {youtubeEmbed ? (
          <div className="tranquila-embed-wrap">
            <iframe src={youtubeEmbed} title={item.text || 'Video'} allowFullScreen loading="lazy" />
          </div>
        ) : isVideoFileUrl(item.link) ? (
          <video controls src={item.link} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : isImageFileUrl(item.link) ? (
          <img src={item.link} alt={item.text || 'Foto tranquila'} loading="lazy" />
        ) : isSafeUrl(item.link) ? (
          <a href={item.link} target="_blank" rel="noopener noreferrer" className="btn-calendar">
            <Icon name="arrowRight" className="ui-icon-blue" /> {linkLabel(item.link as string)}
          </a>
        ) : null}
      </div>
      {item.text && (
        <div className="idea-card-body">
          <h4 className="idea-card-title">{item.text}</h4>
        </div>
      )}
    </div>
  );
}

export default function TranquilaPage() {
  const { items, connected, loading, refresh } = useTranquila();

  const phrases = items.filter((i) => i.type === 'phrase');
  const audios = items.filter((i) => i.type === 'audio');
  const photos = items.filter((i) => i.type === 'photo');

  const isEmpty = !loading && items.length === 0;

  return (
    <>
      <div className="background-wrapper">
        <div className="bg-painting-layer"></div>
        <div className="bg-overlay"></div>
      </div>
      <PetalsCanvas />

      <main className="main-wrapper" id="tranquila-container">
      <header style={{ textAlign: 'center', marginBottom: 12 }}>
        <h1 className="section-title">
          Tu Tranquila <Icon name="heart" className="ui-icon-rose" />
        </h1>
        <p className="section-subtitle">
          Un rincón para cuando necesites respirar: frases, música y fotos para recordarte que todo va a estar bien.
        </p>
        <a href="/" className="btn-ghost-sm" style={{ display: 'inline-block', marginTop: 10 }}>
          <span>← Volver a la invitación</span>
        </a>
      </header>

      {items.length > 0 && (
        <div className={`drive-badge ${connected ? 'drive-connected' : 'drive-local'}`} onClick={refresh} style={{ margin: '0 auto 24px' }}>
          {loading ? (
            <>
              <span className="status-dot yellow"></span>
              <span>Sincronizando...</span>
            </>
          ) : connected ? (
            <>
              <span className="status-dot green"></span>
              <span>
                Guardado en la nube <Icon name="cloud" className="ui-icon-blue" />
              </span>
            </>
          ) : (
            <>
              <span className="status-dot green"></span>
              <span>Guardado en este dispositivo</span>
            </>
          )}
        </div>
      )}

      {isEmpty && (
        <div className="empty-gallery-card glass-panel">
          <span className="empty-icon">
            <Icon name="heart" className="ui-icon-rose ui-icon-xl" />
          </span>
          <h3>Todavía no hay nada acá</h3>
          <p>Pronto voy a ir dejando frases, canciones y fotos para los momentos en que necesites calma.</p>
        </div>
      )}

      {phrases.length > 0 && (
        <section aria-label="Frases calmantes" style={{ marginBottom: 32 }}>
          <h2 className="section-title">Frases para respirar</h2>
          <div className="tranquila-phrases-grid">
            {phrases.map((phrase) => (
              <blockquote key={phrase.id} className="glass-panel tranquila-phrase-card">
                {phrase.text}
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {audios.length > 0 && (
        <section aria-label="Música y audio" style={{ marginBottom: 32 }}>
          <h2 className="section-title">Música para calmarte</h2>
          <div className="tranquila-audio-grid">
            {audios.map((audio) => (
              <AudioCard key={audio.id} item={audio} />
            ))}
          </div>
        </section>
      )}

      {photos.length > 0 && (
        <section aria-label="Fotos y videos calmantes">
          <h2 className="section-title">Fotos y videos para respirar</h2>
          <div className="memories-grid">
            {photos.map((photo) => (
              <PhotoCard key={photo.id} item={photo} />
            ))}
          </div>
        </section>
      )}
      </main>
    </>
  );
}
