import { useEffect, useState } from 'react';

import { fetchLibrary } from '../api/songService';
import { SongRecord } from '../types/api';

const toUrl = (path: string) => (path.startsWith('/') ? path : `/${path}`);

const Library = () => {
  const [songs, setSongs] = useState<SongRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchLibrary();
        setSongs(data);
      } catch (err) {
        console.error(err);
        setError('Unable to load saved songs.');
      }
    };
    void load();
  }, []);

  return (
    <div className="panel">
      <h1>Music Library</h1>
      <p className="hint">These songs are stored on your server under the /data/songs folder.</p>
      {error && <div className="error">{error}</div>}
      {songs.length === 0 ? (
        <p>No songs saved yet. Generate one from the Create flow.</p>
      ) : (
        <div className="song-grid">
          {songs.map((song) => (
            <article key={song.id} className="song-card">
              <h2>{song.title}</h2>
              <p className="chip">{song.style ?? 'Unknown style'}</p>
              <p className="timestamp">Saved {new Date(song.created_at).toLocaleString()}</p>
              <div className="audio-group">
                {song.local_clip_a_path && (
                  <div>
                    <p className="audio-label">Clip A</p>
                    <audio controls src={toUrl(song.local_clip_a_path)} />
                    <a className="download" href={toUrl(song.local_clip_a_path)} download>
                      Download Clip A
                    </a>
                  </div>
                )}
                {song.local_clip_b_path && (
                  <div>
                    <p className="audio-label">Clip B</p>
                    <audio controls src={toUrl(song.local_clip_b_path)} />
                    <a className="download" href={toUrl(song.local_clip_b_path)} download>
                      Download Clip B
                    </a>
                  </div>
                )}
              </div>
              {song.prompt && <p className="prompt">Prompt: {song.prompt}</p>}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Library;
