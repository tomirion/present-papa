import { FormEvent, useCallback, useMemo, useState } from 'react';

import {
  fetchTaskStatus,
  ideate,
  submitGeneration
} from '../api/songService';
import { usePolling } from '../hooks/usePolling';
import { IdeationResult, SongRecord, TaskStatusResponse } from '../types/api';

const models = [
  { value: 'V4_5ALL', label: 'V4 5-All (Default)' },
  { value: 'V4_0', label: 'V4 Base' }
];

const sectionClass = 'panel';
const toUrl = (path: string) => (path.startsWith('/') ? path : `/${path}`);

const IdeationWizard = () => {
  const [theme, setTheme] = useState('');
  const [step, setStep] = useState<'theme' | 'review' | 'configure' | 'generating'>('theme');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ideationResult, setIdeationResult] = useState<IdeationResult | null>(null);
  const [instrumental, setInstrumental] = useState(false);
  const [vocalGender, setVocalGender] = useState<'m' | 'f'>('m');
  const [model, setModel] = useState(models[0].value);
  const [styleWeight, setStyleWeight] = useState(0.65);
  const [weirdnessConstraint, setWeirdnessConstraint] = useState(0.65);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [taskStatus, setTaskStatus] = useState<TaskStatusResponse['task'] | null>(null);
  const [songs, setSongs] = useState<SongRecord[]>([]);

  const resetState = () => {
    setTaskId(null);
    setTaskStatus(null);
    setSongs([]);
    setError(null);
  };

  const handleThemeSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!theme.trim()) {
      setError('Please describe the song theme.');
      return;
    }
    setIsLoading(true);
    setError(null);
    resetState();
    try {
      const result = await ideate(theme.trim());
      setIdeationResult(result);
      setStep('review');
    } catch (err) {
      console.error(err);
      setError('Failed to brainstorm ideas. Ensure AI provider credentials are configured.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGeneration = async () => {
    if (!ideationResult) return;
    setIsLoading(true);
    setError(null);
    setStep('generating');
    try {
      const { taskId: newTaskId } = await submitGeneration({
        title: ideationResult.title,
        style: ideationResult.style,
        prompt: `${ideationResult.prompt}\n\n${ideationResult.lyrics}`.trim(),
        instrumental,
        vocalGender,
        model,
        styleWeight,
        weirdnessConstraint,
        negativeTags: 'Heavy Metal'
      });
      setTaskId(newTaskId);
      try {
        const status = await fetchTaskStatus(newTaskId);
        setTaskStatus(status.task);
        setSongs(status.songs);
      } catch (err) {
        console.warn('Initial status fetch failed', err);
      }
    } catch (err) {
      console.error(err);
      setError('Could not start Suno generation. Check Suno credentials.');
      setStep('configure');
    } finally {
      setIsLoading(false);
    }
  };

  const pollTask = useCallback(async () => {
    if (!taskId) return;
    try {
      const status = await fetchTaskStatus(taskId);
      setTaskStatus(status.task);
      setSongs(status.songs);
    } catch (err) {
      console.error(err);
    }
  }, [taskId]);

  const shouldPoll = useMemo(() => {
    if (!taskId) return false;
    if (!taskStatus) return true;
    return !['completed', 'failed'].includes(taskStatus.status);
  }, [taskId, taskStatus]);

  usePolling(pollTask, 5000, shouldPoll);

  return (
    <div className="wizard">
      <section className={sectionClass}>
        <h1>Step 1 · Theme</h1>
        <p className="hint">Describe the mood, story, or memory you want the song to capture.</p>
        <form onSubmit={handleThemeSubmit} className="form">
          <textarea
            value={theme}
            onChange={(event) => setTheme(event.target.value)}
            rows={4}
            placeholder="Example: Celebrate dad's love for 80s rock and family road trips"
          />
          <button type="submit" disabled={isLoading}>
            {isLoading && step === 'theme' ? 'Thinking…' : 'Brainstorm with AI'}
          </button>
        </form>
      </section>

      {ideationResult && (
        <section className={sectionClass}>
          <h1>Step 2 · Draft</h1>
          <p className="hint">Review the AI draft. Tweak anything you want before moving on.</p>
          <div className="draft">
            <div className="draft__meta">
              <h2>{ideationResult.title}</h2>
              <p className="chip">Style: {ideationResult.style}</p>
              <p>{ideationResult.summary}</p>
            </div>
            <pre>{ideationResult.lyrics}</pre>
          </div>
          <div className="actions">
            <button type="button" onClick={() => setStep('configure')}>
              Looks great · Configure audio
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setStep('theme');
                setIdeationResult(null);
              }}
            >
              Restart Theme
            </button>
          </div>
        </section>
      )}

      {(step === 'configure' || step === 'generating') && ideationResult && (
        <section className={sectionClass}>
          <h1>Step 3 · Settings</h1>
          <p className="hint">Fine tune the generation parameters before sending the request to Suno.</p>
          <div className="grid">
            <label>
              <span>Instrumental Only</span>
              <input
                type="checkbox"
                checked={instrumental}
                onChange={(event) => setInstrumental(event.target.checked)}
              />
            </label>

            <label>
              <span>Vocal Gender</span>
              <select
                value={vocalGender}
                onChange={(event) => setVocalGender(event.target.value as 'm' | 'f')}
              >
                <option value="m">Male</option>
                <option value="f">Female</option>
              </select>
            </label>

            <label>
              <span>Model</span>
              <select value={model} onChange={(event) => setModel(event.target.value)}>
                {models.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>Style Weight ({styleWeight.toFixed(2)})</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={styleWeight}
                onChange={(event) => setStyleWeight(Number(event.target.value))}
              />
            </label>

            <label>
              <span>Weirdness Constraint ({weirdnessConstraint.toFixed(2)})</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={weirdnessConstraint}
                onChange={(event) => setWeirdnessConstraint(Number(event.target.value))}
              />
            </label>
          </div>
          <div className="actions">
            <button type="button" disabled={isLoading || step === 'generating'} onClick={handleGeneration}>
              {isLoading && step === 'generating' ? 'Submitting…' : 'Generate with Suno'}
            </button>
          </div>
        </section>
      )}

      {step === 'generating' && (
        <section className={sectionClass}>
          <h1>Step 4 · Generation</h1>
          <p className="hint">We will keep checking Suno until your clips are ready. You can leave this tab open.</p>
          <div className="status">
            <p>Status: {taskStatus?.status ?? 'Waiting for confirmation…'}</p>
            <p>Task ID: {taskId}</p>
          </div>
          {songs.length > 0 && (
            <div className="song-results">
              <h2>Ready to Play</h2>
              <div className="song-grid">
                {songs.map((song) => (
                  <article key={song.id} className="song-card">
                    <h3>{song.title}</h3>
                    <p className="chip">{song.style ?? 'Unknown style'}</p>
                    <div className="audio-group">
                      {song.local_clip_a_path && (
                        <div>
                          <p className="audio-label">Clip A</p>
                          <audio controls src={toUrl(song.local_clip_a_path)} />
                        </div>
                      )}
                      {song.local_clip_b_path && (
                        <div>
                          <p className="audio-label">Clip B</p>
                          <audio controls src={toUrl(song.local_clip_b_path)} />
                        </div>
                      )}
                    </div>
                    <p className="timestamp">Saved {new Date(song.created_at).toLocaleString()}</p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {error && <div className="error">{error}</div>}
    </div>
  );
};

export default IdeationWizard;
