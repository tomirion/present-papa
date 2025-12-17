import React, { FormEvent, useEffect, useState } from 'react';

import { getSettings, updateSettings } from '../api/songService';
import { LyricLanguage, SettingsResponse } from '../types/api';
import { useAppLanguage } from '../context/AppLanguageContext';
import { translations } from '../locale/copy';
import { useTheme } from '../context/ThemeContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type AiProvider = SettingsResponse['aiProvider'];

const Settings = () => {
  const { language: uiLanguage, setLanguage: setUiLanguage } = useAppLanguage();
  const copy = translations[uiLanguage];
  const text = copy.settings;
  const { theme, setTheme } = useTheme();

  const [openAiApiKey, setOpenAiApiKey] = useState('');
  const [googleApiKey, setGoogleApiKey] = useState('');
  const [aiProvider, setAiProvider] = useState<AiProvider>('openai');
  const [appLanguage, setAppLanguage] = useState<LyricLanguage>(uiLanguage);
  const [openAiStored, setOpenAiStored] = useState(false);
  const [googleStored, setGoogleStored] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getSettings();
        setOpenAiStored(data.openAiApiKeyStored);
        setGoogleStored(data.googleApiKeyStored);
        setAiProvider(data.aiProvider);
        setAppLanguage(data.appLanguage);
        setUiLanguage(data.appLanguage);
      } catch (err) {
        console.error(err);
        const loadErrorMessage = translations[uiLanguage].settings.loadError;
        setError(loadErrorMessage);
      }
    };
    void load();
  }, [setUiLanguage, uiLanguage]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setMessage(null);
    setError(null);
    try {
      await updateSettings({
        aiProvider,
        appLanguage,
        openAiApiKey: openAiApiKey.trim() || undefined,
        googleApiKey: googleApiKey.trim() || undefined
      });
      if (openAiApiKey.trim()) {
        setOpenAiStored(true);
      }
      if (googleApiKey.trim()) {
        setGoogleStored(true);
      }
      setUiLanguage(appLanguage);
      setMessage(translations[appLanguage].settings.saveSuccess);
      setOpenAiApiKey('');
      setGoogleApiKey('');
    } catch (err) {
      console.error(err);
      setError(translations[appLanguage].settings.saveFail);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="border border-border/60 bg-card/90 p-8 shadow-panel-light dark:bg-card/80">
      <CardHeader className="space-y-2 p-0">
        <CardTitle className="text-2xl font-semibold">{text.title}</CardTitle>
        <CardDescription className="text-base text-muted-foreground">{text.hint}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 p-0 pt-6">
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label>{text.aiProviderLabel}</Label>
            <Select value={aiProvider} onValueChange={(value) => setAiProvider(value as AiProvider)}>
              <SelectTrigger className="h-11 rounded-xl border border-border/70 bg-background/60">
                <SelectValue placeholder={text.aiProviderLabel} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="openai">{text.providerOptions.openai}</SelectItem>
                <SelectItem value="google">{text.providerOptions.google}</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">{text.aiProviderHelp}</p>
          </div>

          <div className="space-y-3">
            <Label>{text.themeLabel}</Label>
            <div className="rounded-full border border-border/70 bg-muted/70 p-1">
              <div className="grid grid-cols-2 gap-1">
                {(['light', 'dark'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setTheme(mode)}
                    className={cn(
                      'w-full rounded-full px-4 py-2 text-sm font-semibold transition-all',
                      theme === mode
                        ? 'bg-card text-foreground shadow-panel-light'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {mode === 'light' ? text.themeLight : text.themeDark}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-sm text-muted-foreground">{text.themeHelp}</p>
          </div>

          <div className="space-y-2">
            <Label>{text.appLanguageLabel}</Label>
            <Select value={appLanguage} onValueChange={(value) => setAppLanguage(value as LyricLanguage)}>
              <SelectTrigger className="h-11 rounded-xl border border-border/70 bg-background/60">
                <SelectValue placeholder={text.appLanguageLabel} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="english">{copy.languageNames.english}</SelectItem>
                <SelectItem value="german">{copy.languageNames.german}</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">{text.appLanguageHelp}</p>
          </div>

          <div className="space-y-2">
            <Label>{text.openAiLabel}</Label>
            <Input
              type="password"
              value={openAiApiKey}
              onChange={(event) => setOpenAiApiKey(event.target.value)}
              placeholder={text.openAiPlaceholder}
              className="h-11 rounded-xl border border-border/70 bg-background/60"
            />
            <p className="text-sm text-muted-foreground">
              Status: {openAiStored ? text.statusStored : text.statusMissing}
            </p>
          </div>

          <div className="space-y-2">
            <Label>{text.googleLabel}</Label>
            <Input
              type="password"
              value={googleApiKey}
              onChange={(event) => setGoogleApiKey(event.target.value)}
              placeholder={text.googlePlaceholder}
              className="h-11 rounded-xl border border-border/70 bg-background/60"
            />
            <p className="text-sm text-muted-foreground">
              Status: {googleStored ? text.statusStored : text.statusMissing}
            </p>
          </div>

          <Button type="submit" size="lg" disabled={isSaving} className="w-full rounded-xl text-base">
            {isSaving ? text.savingLabel : text.saveLabel}
          </Button>
        </form>

        {message && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
            {error}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default Settings;
