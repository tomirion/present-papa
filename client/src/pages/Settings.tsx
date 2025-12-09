import { FormEvent, useEffect, useState } from 'react';

import { getSettings, updateSettings } from '../api/songService';
import { SettingsResponse } from '../types/api';

type AiProvider = SettingsResponse['aiProvider'];

const Settings = () => {
  const [sunoApiKey, setSunoApiKey] = useState('');
  const [openAiApiKey, setOpenAiApiKey] = useState('');
  const [publicBaseUrl, setPublicBaseUrl] = useState('');
  const [googleApiKey, setGoogleApiKey] = useState('');
  const [aiProvider, setAiProvider] = useState<AiProvider>('openai');
  const [sunoStored, setSunoStored] = useState(false);
  const [openAiStored, setOpenAiStored] = useState(false);
  const [googleStored, setGoogleStored] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getSettings();
        setSunoStored(data.sunoApiKeyStored);
        setOpenAiStored(data.openAiApiKeyStored);
        setGoogleStored(data.googleApiKeyStored);
        setAiProvider(data.aiProvider);
        setPublicBaseUrl(data.publicBaseUrl ?? '');
      } catch (err) {
        console.error(err);
        setError('Unable to load settings from server');
      }
    };
    void load();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setMessage(null);
    setError(null);
    try {
      await updateSettings({
        sunoApiKey: sunoApiKey.trim() || undefined,
        openAiApiKey: openAiApiKey.trim() || undefined,
        googleApiKey: googleApiKey.trim() || undefined,
        aiProvider,
        publicBaseUrl: publicBaseUrl.trim() || undefined
      });
      setMessage('Settings saved successfully.');
      if (sunoApiKey.trim()) {
        setSunoStored(true);
        setSunoApiKey('');
      }
      if (openAiApiKey.trim()) {
        setOpenAiStored(true);
        setOpenAiApiKey('');
      }
      if (googleApiKey.trim()) {
        setGoogleStored(true);
        setGoogleApiKey('');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to save settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="panel">
      <h1>API Settings</h1>
      <p className="hint">
        These values are stored securely in the local SQLite database on your server. Save your Suno,
        OpenAI, or Google credentials here; keys are not displayed once saved.
      </p>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          <span>Suno API Token</span>
          <input
            type="password"
            value={sunoApiKey}
            onChange={(event) => setSunoApiKey(event.target.value)}
            placeholder="Bearer token from Suno"
          />
          <small>Status: {sunoStored ? 'Stored on server' : 'Not saved yet'}</small>
        </label>
        <label>
          <span>AI Provider</span>
          <select value={aiProvider} onChange={(event) => setAiProvider(event.target.value as AiProvider)}>
            <option value="openai">OpenAI (ChatGPT)</option>
            <option value="google">Google Gemini</option>
          </select>
          <small>Choose the provider used for lyric ideation.</small>
        </label>
        <label>
          <span>OpenAI API Key</span>
          <input
            type="password"
            value={openAiApiKey}
            onChange={(event) => setOpenAiApiKey(event.target.value)}
            placeholder="sk-..."
          />
          <small>Status: {openAiStored ? 'Stored on server' : 'Not saved yet'}</small>
        </label>
        <label>
          <span>Google API Key</span>
          <input
            type="password"
            value={googleApiKey}
            onChange={(event) => setGoogleApiKey(event.target.value)}
            placeholder="AI Studio key"
          />
          <small>Status: {googleStored ? 'Stored on server' : 'Not saved yet'}</small>
        </label>
        <label>
          <span>Public Base URL</span>
          <input
            type="url"
            value={publicBaseUrl}
            onChange={(event) => setPublicBaseUrl(event.target.value)}
            placeholder="https://your-server.example.com"
          />
          <small>
            Optional. Provide this when your server is publicly reachable so Suno can call back; leave blank during local development and the app will rely on polling only.
          </small>
        </label>
        <button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : 'Save Settings'}
        </button>
      </form>
      {message && <div className="success">{message}</div>}
      {error && <div className="error">{error}</div>}
    </div>
  );
};

export default Settings;
