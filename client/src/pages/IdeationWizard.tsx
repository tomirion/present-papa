import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import {
  createProject,
  createSongDraft,
  generateSunoPrompt,
  getProject,
  refineSongDraft,
  updateProject
} from '../api/songService';
import { useAppLanguage } from '../context/AppLanguageContext';
import { translations } from '../locale/copy';
import { SongBrief, SongDraft, SunoPromptResult } from '../types/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const parseTraits = (value: string) =>
  value
    .split(/[,\n]/)
    .map((part) => part.trim())
    .filter((part) => part.length >= 2)
    .slice(0, 8);

const parseGenres = (value: string) =>
  value
    .split(/[\n,]/)
    .map((part) => part.trim())
    .filter((part) => part.length >= 2)
    .slice(0, 6);

const createDefaultBrief = (language: SongBrief['language'], defaultTrait: string, defaultGenre: string): SongBrief => ({
  subjectName: '',
  subjectDescriptor: '',
  occasion: '',
  aboutPerson: '',
  personalityTraits: parseTraits(defaultTrait),
  genre: defaultGenre,
  singerGender: 'non-binary',
  language,
  extraNotes: ''
});

const normalizeBrief = (incoming: SongBrief): SongBrief => ({
  ...incoming,
  subjectDescriptor: incoming.subjectDescriptor ?? '',
  genre: incoming.genre?.toLowerCase() === 'unspecified' ? '' : incoming.genre,
  personalityTraits: Array.isArray(incoming.personalityTraits) ? incoming.personalityTraits : []
});

type ToastVariant = 'success' | 'error';

const ToastMessage = ({
  message,
  variant,
  onDismiss
}: {
  message: string;
  variant: ToastVariant;
  onDismiss: () => void;
}) => (
  <div
    className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-sm shadow-panel-light backdrop-blur ${variant === 'success'
      ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-50'
      : 'border-red-400/40 bg-red-500/20 text-red-50'
      }`}
    role={variant === 'error' ? 'alert' : 'status'}
    aria-live="polite"
  >
    <span className="flex-1">{message}</span>
    <button
      type="button"
      onClick={onDismiss}
      className="rounded-full border border-white/30 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white/80 transition hover:bg-white/15"
      aria-label="Dismiss notification"
    >
      Close
    </button>
  </div>
);

const isServiceUnavailableError = (error: unknown): boolean => {
  if (!error || typeof error !== 'object') {
    return false;
  }
  const responseStatus = (error as { response?: { status?: number } }).response?.status;
  if (responseStatus === 503) {
    return true;
  }
  const directStatus = (error as { status?: number }).status;
  if (directStatus === 503) {
    return true;
  }
  const cause = (error as { cause?: unknown }).cause;
  if (cause && typeof cause === 'object') {
    const causeStatus = (cause as { status?: number; response?: { status?: number } }).status ??
      (cause as { response?: { status?: number } }).response?.status;
    if (causeStatus === 503) {
      return true;
    }
  }
  return false;
};

type SongDraftBundleOverrides = {
  brief?: SongBrief;
  lyrics?: string;
  draft?: SongDraft | null;
  prompt?: SunoPromptResult | null;
};

const IdeationWizard = () => {
  const { language: appLanguage } = useAppLanguage();
  const copy = translations[appLanguage];
  const [searchParams, setSearchParams] = useSearchParams();
  const initialBriefFactory = () => createDefaultBrief(appLanguage, copy.wizard.defaultTrait, copy.wizard.defaultGenre);

  const [brief, setBrief] = useState<SongBrief>(initialBriefFactory);
  const [briefBaseline, setBriefBaseline] = useState(() => JSON.stringify(initialBriefFactory()));
  const [traitField, setTraitField] = useState(copy.wizard.defaultTrait);
  const [genreField, setGenreField] = useState(copy.wizard.defaultGenre);
  const [draft, setDraft] = useState<SongDraft | null>(null);
  const [lyrics, setLyrics] = useState('');
  const [songTitle, setSongTitle] = useState('');
  const [isTitleDirty, setIsTitleDirty] = useState(false);
  const [isBriefLanguageDirty, setBriefLanguageDirty] = useState(false);
  const [refinePrompt, setRefinePrompt] = useState('');
  const [promptResult, setPromptResult] = useState<SunoPromptResult | null>(null);
  const [isDraftLoading, setDraftLoading] = useState(false);
  const [isRefining, setRefining] = useState(false);
  const [isProjectLoading, setProjectLoading] = useState(false);
  const [isSavingProject, setSavingProject] = useState(false);
  const [activeProjectId, setActiveProjectId] = useState<number | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPromptUpdating, setPromptUpdating] = useState(false);
  const isGenerating = isDraftLoading || isPromptUpdating || isRefining;
  const briefSignature = useMemo(() => JSON.stringify(brief), [brief]);
  const isBriefDirty = useMemo(() => briefSignature !== briefBaseline, [briefBaseline, briefSignature]);
  const hasGeneratedBundle = useMemo(() => Boolean(draft && promptResult), [draft, promptResult]);
  const showUpdateActions = hasGeneratedBundle;
  const lyricLanguageOptions: SongBrief['language'][] = ['english', 'german'];
  const locale = useMemo(() => (appLanguage === 'german' ? 'de-DE' : 'en-US'), [appLanguage]);
  const displayTimeZone = 'Europe/Zurich';
  const projectIdParam = searchParams.get('project');
  const parseApiTimestamp = (value: string) => {
    // Server stores timestamps via SQLite CURRENT_TIMESTAMP (UTC) as: "YYYY-MM-DD HH:MM:SS".
    // JS may parse that as local time, which results in a 1-hour offset in CET.
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)) {
      return new Date(`${value.replace(' ', 'T')}Z`);
    }
    return new Date(value);
  };
  const formatSavedAt = (value: string) =>
    new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: displayTimeZone }).format(
      parseApiTimestamp(value)
    );
  const safeLyrics = typeof lyrics === 'string' ? lyrics : '';
  const safeLyricsTrimmed = safeLyrics.trim();
  const canUpdatePromptOnly = hasGeneratedBundle && isBriefDirty && safeLyricsTrimmed.length >= 40;
  const lyricsRef = useRef<HTMLTextAreaElement | null>(null);
  const selectedSingerLabel = useMemo(() => {
    const match = copy.wizard.singerOptions.find((option) => option.value === brief.singerGender);
    return match ? match.label : copy.wizard.singerOptions[0]?.label ?? '';
  }, [brief.singerGender, copy.wizard.singerOptions]);
  const promptTextForCopy = useMemo(() => {
    if (!promptResult) {
      return '';
    }
    const resolvedTitle = songTitle.trim() || promptResult.title;
    return [`${copy.wizard.promptSongTitleLabel}: ${resolvedTitle}`, '', promptResult.sunoPrompt.trim()].join('\n').trim();
  }, [copy.wizard.promptSongTitleLabel, promptResult, songTitle]);
  const activeTraitSet = useMemo(() => {
    return new Set(brief.personalityTraits.map((trait) => trait.trim().toLowerCase()).filter(Boolean));
  }, [brief.personalityTraits]);
  const activeGenreSet = useMemo(() => {
    return new Set(parseGenres(genreField).map((genre) => genre.toLowerCase()));
  }, [genreField]);

  const getAiErrorMessage = useCallback(
    (err: unknown, fallback: string) =>
      isServiceUnavailableError(err) ? copy.wizard.errors.providerOverloaded : fallback,
    [copy.wizard.errors.providerOverloaded]
  );

  useEffect(() => {
    if (!toast) {
      return;
    }
    const timeoutId = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  const persistProject = useCallback(
    async (
      overrides: SongDraftBundleOverrides & { title?: string } = {},
      options: { silent?: boolean } = {}
    ) => {
      const { silent = false } = options;
      const finalBrief = overrides.brief ?? brief;
      const rawLyrics = overrides.lyrics ?? safeLyrics;
      const finalLyrics = (typeof rawLyrics === 'string' ? rawLyrics : '').trim();

      if (finalLyrics.length < 10) {
        if (!silent) {
          setError(copy.wizard.errors.lyricsMissing);
        }
        return;
      }

      if (!silent) {
        setError(null);
        setSavingProject(true);
      }

      try {
        const resolvedTitle = (overrides.title ?? songTitle).trim() || finalBrief.subjectName || copy.wizard.untitledProjectName;
        const resolvedDraft = overrides.draft !== undefined ? overrides.draft : draft ?? undefined;
        const resolvedPrompt = overrides.prompt !== undefined ? overrides.prompt : promptResult ?? undefined;
        const payload = {
          title: resolvedTitle,
          brief: finalBrief,
          lyrics: finalLyrics,
          draft: resolvedDraft ?? undefined,
          prompt: resolvedPrompt ?? undefined
        };

        const updatingExisting = Boolean(activeProjectId);
        const response = updatingExisting && activeProjectId
          ? await updateProject(activeProjectId, payload)
          : await createProject(payload);

        setActiveProjectId(response.id);
        setLastSavedAt(response.updatedAt);
        setSearchParams({ project: String(response.id) }, { replace: true });

        if (!silent) {
          setToast(updatingExisting ? copy.wizard.toasts.projectUpdated : copy.wizard.toasts.projectSaved);
        }
      } catch (err) {
        console.error(err);
        if (!silent) {
          setError(copy.wizard.errors.projectSaveFailed);
        }
      } finally {
        if (!silent) {
          setSavingProject(false);
        }
      }
    },
    [
      activeProjectId,
      brief,
      copy,
      draft,
      promptResult,
      safeLyrics,
      setSearchParams,
      songTitle
    ]
  );

  useEffect(() => {
    if (safeLyricsTrimmed.length < 10) {
      return;
    }

    const timer = setTimeout(() => {
      void persistProject({}, { silent: true });
    }, 1200);

    return () => {
      clearTimeout(timer);
    };
  }, [briefSignature, persistProject, promptResult?.sunoPrompt, safeLyricsTrimmed, songTitle]);

  useEffect(() => {
    const node = lyricsRef.current;
    if (!node) {
      return;
    }
    node.style.height = 'auto';
    node.style.height = `${node.scrollHeight}px`;
  }, [safeLyrics]);

  const canGenerateDraft = useMemo(() => {
    return (
      brief.subjectName.trim().length > 1 &&
      brief.aboutPerson.trim().length > 9
    );
  }, [brief]);

  useEffect(() => {
    if (!projectIdParam) {
      return;
    }
    const parsedId = Number(projectIdParam);
    if (Number.isNaN(parsedId)) {
      return;
    }

    const loadProjectFromLibrary = async () => {
      try {
        setProjectLoading(true);
        setError(null);
        const project = await getProject(parsedId);
        const normalizedBrief = normalizeBrief(project.brief);
        setBrief(normalizedBrief);
        setBriefBaseline(JSON.stringify(normalizedBrief));
        setTraitField(normalizedBrief.personalityTraits.join(', '));
        setGenreField(normalizedBrief.genre);
        setLyrics(typeof project.lyrics === 'string' ? project.lyrics : '');
        setSongTitle(project.title);
        setIsTitleDirty(false);
        setDraft(project.draft ?? null);
        setActiveProjectId(project.id);
        setLastSavedAt(project.updatedAt);
        setBriefLanguageDirty(project.brief.language !== appLanguage);
        setPromptResult(project.prompt ?? null);
        setRefinePrompt('');
        setToast(copy.wizard.toasts.projectLoaded);
      } catch (err) {
        console.error(err);
        setError(copy.wizard.errors.projectLoadFailed);
      } finally {
        setProjectLoading(false);
      }
    };

    void loadProjectFromLibrary();
  }, [appLanguage, copy.wizard.errors.projectLoadFailed, copy.wizard.toasts.projectLoaded, projectIdParam]);

  useEffect(() => {
    if (!projectIdParam) {
      setActiveProjectId(null);
      setLastSavedAt(null);
    }
  }, [projectIdParam]);

  const isBriefPristine =
    !brief.subjectName &&
    !brief.subjectDescriptor &&
    !brief.aboutPerson &&
    !brief.extraNotes &&
    !lyrics &&
    !draft;

  useEffect(() => {
    if (!isBriefLanguageDirty && brief.language !== appLanguage) {
      setBrief((prev) => ({ ...prev, language: appLanguage }));
    }

    if (isBriefPristine) {
      if (traitField !== copy.wizard.defaultTrait) {
        const nextTrait = copy.wizard.defaultTrait;
        setTraitField(nextTrait);
        setBrief((prev) => ({ ...prev, personalityTraits: parseTraits(nextTrait) }));
      }

      if (genreField !== copy.wizard.defaultGenre) {
        const nextGenre = copy.wizard.defaultGenre;
        setGenreField(nextGenre);
        setBrief((prev) => ({ ...prev, genre: nextGenre }));
      }
    }
  }, [appLanguage, brief.language, copy.wizard.defaultGenre, copy.wizard.defaultTrait, genreField, isBriefLanguageDirty, isBriefPristine, traitField]);

  useEffect(() => {
    if (isBriefLanguageDirty && isBriefPristine && brief.language === appLanguage) {
      setBriefLanguageDirty(false);
    }
  }, [appLanguage, brief.language, isBriefLanguageDirty, isBriefPristine]);

  const updateTraits = (value: string) => {
    setTraitField(value);
    setBrief((prev) => ({ ...prev, personalityTraits: parseTraits(value) }));
  };

  const appendTraitSuggestion = (trait: string) => {
    const alreadyIncluded = traitField.toLowerCase().includes(trait.toLowerCase());
    const nextValue = alreadyIncluded ? traitField : `${traitField}${traitField ? ', ' : ''}${trait}`;
    updateTraits(nextValue);
  };

  const selectGenreSuggestion = (genre: string) => {
    const normalized = genre.toLowerCase();
    const tokens = parseGenres(genreField);
    const alreadyIncluded = tokens.some((token) => token.toLowerCase() === normalized);
    const nextTokens = alreadyIncluded ? tokens : [...tokens, genre];
    const nextValue = nextTokens.join(', ');
    setGenreField(nextValue);
    setBrief((prev) => ({ ...prev, genre: nextValue }));
  };

  const handleDraftSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canGenerateDraft) {
      setError(copy.wizard.errors.briefIncomplete);
      return;
    }
    setDraftLoading(true);
    setError(null);
    setToast(null);
    setPromptResult(null);
    try {
      const bundle = await createSongDraft(brief);
      const nextLyrics = typeof bundle.draft.lyrics === 'string' ? bundle.draft.lyrics : '';

      setDraft(bundle.draft);
      setLyrics(nextLyrics);
      setSongTitle(bundle.draft.title);
      setIsTitleDirty(false);
      setPromptResult(bundle.prompt);
      setToast(copy.wizard.toasts.ready);
      setBriefBaseline(briefSignature);
      if (!activeProjectId) {
        await persistProject(
          { brief, lyrics: nextLyrics, draft: bundle.draft, prompt: bundle.prompt, title: bundle.draft.title },
          { silent: true }
        );
      }
    } catch (err) {
      console.error(err);
      setError(getAiErrorMessage(err, copy.wizard.errors.draftFailed));
    } finally {
      setDraftLoading(false);
    }
  };

  const handlePromptUpdateOnly = async () => {
    if (!canUpdatePromptOnly) {
      return;
    }
    if (safeLyricsTrimmed.length < 40) {
      setError(copy.wizard.errors.lyricsMissing);
      return;
    }
    setPromptUpdating(true);
    setError(null);
    setToast(null);
    try {
      const prompt = await generateSunoPrompt({
        brief,
        lyrics: safeLyrics,
        title: songTitle.trim() || undefined
      });
      setPromptResult(prompt);
      setBriefBaseline(briefSignature);
      setToast(copy.wizard.toasts.ready);
    } catch (err) {
      console.error(err);
      setError(getAiErrorMessage(err, copy.wizard.errors.promptFailed));
    } finally {
      setPromptUpdating(false);
    }
  };

  const handleRefine = async () => {
    if (!draft || !refinePrompt.trim()) {
      setError(copy.wizard.errors.refineMissing);
      return;
    }
    setRefining(true);
    setError(null);
    setToast(null);
    setPromptResult(null);
    try {
      const bundle = await refineSongDraft({ brief, lyrics: safeLyrics, instruction: refinePrompt.trim() });
      setDraft(bundle.draft);
      setLyrics(bundle.draft.lyrics);
      if (!isTitleDirty) {
        setSongTitle(bundle.draft.title);
      }
      setPromptResult(bundle.prompt);
      setToast(copy.wizard.toasts.ready);
      setRefinePrompt('');
    } catch (err) {
      console.error(err);
      setError(getAiErrorMessage(err, copy.wizard.errors.refineFailed));
    } finally {
      setRefining(false);
    }
  };

  const handleSaveProject = () => {
    void persistProject();
  };

  const handleCopyLyrics = async () => {
    if (!safeLyricsTrimmed) {
      setError(copy.wizard.errors.lyricsMissing);
      return;
    }
    if (!navigator.clipboard?.writeText) {
      setToast(copy.wizard.toasts.clipboardMissing);
      return;
    }
    try {
      await navigator.clipboard.writeText(safeLyricsTrimmed);
      setToast(copy.wizard.toasts.lyricsCopied);
    } catch (err) {
      console.warn('Clipboard copy failed', err);
      setToast(copy.wizard.toasts.copyFailed);
    }
  };

  const handleCopyPrompt = async () => {
    if (!promptResult || !promptTextForCopy) return;
    if (!navigator.clipboard?.writeText) {
      setToast(copy.wizard.toasts.clipboardMissing);
      return;
    }
    try {
      await navigator.clipboard.writeText(promptTextForCopy);
      setToast(copy.wizard.toasts.copied);
    } catch (err) {
      console.warn('Clipboard copy failed', err);
      setToast(copy.wizard.toasts.copyFailed);
    }
  };

  return (
    <>
      <div className="space-y-8">
        <Card className="border border-border/60 bg-card/90 p-8 shadow-panel-light backdrop-blur-xl dark:bg-card/80">
          <CardHeader className="space-y-2 p-0">
            <CardTitle className="text-2xl font-semibold">{copy.wizard.songBriefTitle}</CardTitle>
            <CardDescription className="text-base text-muted-foreground">{copy.wizard.songBriefHint}</CardDescription>
          </CardHeader>
          <CardContent className="p-0 pt-6">
            <form className="space-y-6" onSubmit={handleDraftSubmit}>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="subjectName">{copy.wizard.subjectLabel}</Label>
                  <Input
                    id="subjectName"
                    value={brief.subjectName}
                    onChange={(event) => setBrief({ ...brief, subjectName: event.target.value })}
                    placeholder={copy.wizard.subjectPlaceholder}
                    className="h-11 rounded-xl border-border/70 bg-background/70"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subjectDescriptor">{copy.wizard.subjectDescriptorLabel}</Label>
                  <Input
                    id="subjectDescriptor"
                    value={brief.subjectDescriptor ?? ''}
                    onChange={(event) => setBrief({ ...brief, subjectDescriptor: event.target.value })}
                    placeholder={copy.wizard.subjectDescriptorPlaceholder}
                    className="h-11 rounded-xl border-border/70 bg-background/70"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="occasion">{copy.wizard.occasionLabel}</Label>
                <Input
                  id="occasion"
                  value={brief.occasion}
                  onChange={(event) => setBrief({ ...brief, occasion: event.target.value })}
                  placeholder={copy.wizard.occasionPlaceholder}
                  className="h-11 rounded-xl border-border/70 bg-background/70"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="about">{copy.wizard.aboutLabel}</Label>
                <Textarea
                  id="about"
                  rows={4}
                  value={brief.aboutPerson}
                  onChange={(event) => setBrief({ ...brief, aboutPerson: event.target.value })}
                  placeholder={copy.wizard.aboutPlaceholder}
                  className="rounded-2xl border-border/70 bg-background/70"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">{copy.wizard.extraLabel}</Label>
                <Textarea
                  id="notes"
                  rows={3}
                  value={brief.extraNotes}
                  onChange={(event) => setBrief({ ...brief, extraNotes: event.target.value })}
                  placeholder={copy.wizard.extraPlaceholder}
                  className="rounded-2xl border-border/70 bg-background/70"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-3 rounded-2xl border border-border/60 bg-background/50 p-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{copy.wizard.genreLabel}</p>
                    <p className="text-xs text-muted-foreground">{copy.wizard.genreOptionsLabel}</p>
                  </div>
                  <Textarea
                    rows={2}
                    value={genreField}
                    onChange={(event) => {
                      setGenreField(event.target.value);
                      setBrief((prev) => ({ ...prev, genre: event.target.value }));
                    }}
                    placeholder={copy.wizard.genrePlaceholder}
                    className="rounded-xl border-border/60 bg-background/70"
                  />
                  <p className="text-xs text-muted-foreground">{copy.wizard.genreOptionsLabel}</p>
                  <div className="flex flex-wrap gap-2">
                    {copy.wizard.genreSuggestions.map((genre) => {
                      const isActive = activeGenreSet.has(genre.toLowerCase());
                      return (
                        <Button
                          key={genre}
                          type="button"
                          variant={isActive ? 'secondary' : 'outline'}
                          size="sm"
                          className={`rounded-full px-3 transition-colors${isActive ? ' shadow-panel-light' : ''}`}
                          onClick={() => selectGenreSuggestion(genre)}
                        >
                          {genre}
                        </Button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-border/60 bg-background/50 p-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{copy.wizard.traitsLabel}</p>
                    <p className="text-xs text-muted-foreground">{copy.wizard.traitsHint}</p>
                  </div>
                  <Textarea
                    rows={3}
                    value={traitField}
                    onChange={(event) => updateTraits(event.target.value)}
                    placeholder={copy.wizard.traitsPlaceholder}
                    className="rounded-xl border-border/60 bg-background/70"
                  />
                  <p className="text-xs text-muted-foreground">{copy.wizard.traitsOptionsLabel}</p>
                  <div className="flex flex-wrap gap-2">
                    {copy.wizard.traitSuggestions.map((trait) => {
                      const isActive = activeTraitSet.has(trait.toLowerCase());
                      return (
                        <Button
                          key={trait}
                          type="button"
                          variant={isActive ? 'secondary' : 'outline'}
                          size="sm"
                          className={`rounded-full px-3 transition-colors${isActive ? ' shadow-panel-light' : ''}`}
                          onClick={() => appendTraitSuggestion(trait)}
                        >
                          {trait}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>{copy.wizard.singerLabel}</Label>
                <Select
                  value={brief.singerGender}
                  onValueChange={(value) =>
                    setBrief({ ...brief, singerGender: value as SongBrief['singerGender'] })
                  }
                >
                  <SelectTrigger className="h-11 rounded-xl border border-border/70 bg-background/70">
                    <SelectValue placeholder={copy.wizard.singerLabel} />
                  </SelectTrigger>
                  <SelectContent>
                    {copy.wizard.singerOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>{copy.wizard.languageLabel}</Label>
                <div className="rounded-full border border-border/60 bg-muted/60 p-1">
                  <ToggleGroup
                    type="single"
                    value={brief.language}
                    onValueChange={(value) => {
                      if (!value) return;
                      setBrief((prev) => ({ ...prev, language: value as SongBrief['language'] }));
                      setBriefLanguageDirty(true);
                    }}
                    className="grid grid-cols-2 gap-1"
                  >
                    {lyricLanguageOptions.map((value) => (
                      <ToggleGroupItem
                        key={value}
                        value={value}
                        className="h-10 rounded-full text-sm font-semibold"
                      >
                        {copy.languageNames[value]}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </div>
              </div>

              {showUpdateActions ? (
                <div className="grid gap-3 md:grid-cols-2">
                  <Button
                    type="submit"
                    disabled={!canGenerateDraft || isDraftLoading}
                    className="w-full rounded-2xl py-6 text-lg font-semibold"
                  >
                    {isDraftLoading ? copy.wizard.submitLoading : copy.wizard.updateBothLabel}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isPromptUpdating || !canUpdatePromptOnly}
                    className="w-full rounded-2xl py-6 text-lg font-semibold"
                    onClick={handlePromptUpdateOnly}
                  >
                    {isPromptUpdating ? copy.wizard.promptLoading : copy.wizard.updatePromptLabel}
                  </Button>
                </div>
              ) : (
                <Button
                  type="submit"
                  disabled={!canGenerateDraft || isDraftLoading}
                  className="w-full rounded-2xl py-6 text-lg font-semibold"
                >
                  {isDraftLoading ? copy.wizard.submitLoading : copy.wizard.submitLabel}
                </Button>
              )}
            </form>
          </CardContent>
        </Card>

        {draft && (
          <Card className="border border-border/60 bg-card/90 p-8 shadow-panel-light backdrop-blur-xl dark:bg-card/80">
            <CardHeader className="space-y-2 p-0">
              <CardTitle className="text-2xl font-semibold">{copy.wizard.workspaceTitle}</CardTitle>
              <CardDescription className="text-base text-muted-foreground">{copy.wizard.workspaceHint}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 p-0 pt-6">
              {isProjectLoading && (
                <div className="rounded-xl border border-dashed border-border/60 bg-background/50 px-4 py-3 text-sm text-muted-foreground">
                  {copy.wizard.projectLoading}
                </div>
              )}

              <div className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-background/50 p-4 md:flex-row md:items-center md:justify-between">
                <p className="text-sm text-muted-foreground">
                  {lastSavedAt
                    ? `${copy.wizard.projectStatusSavedPrefix}: ${formatSavedAt(lastSavedAt)}`
                    : copy.wizard.projectStatusUnsaved}
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    className="rounded-xl"
                    onClick={handleCopyLyrics}
                    disabled={!safeLyricsTrimmed}
                  >
                    {copy.wizard.copyLyricsButton}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    className="rounded-xl"
                    onClick={handleSaveProject}
                    disabled={isSavingProject || safeLyricsTrimmed.length < 10}
                  >
                    {isSavingProject ? copy.wizard.saveProjectLoading : copy.wizard.saveProjectButton}
                  </Button>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span>{copy.wizard.singerReminderLabel}</span>
                <Badge variant="secondary" className="rounded-full px-3 py-1 text-xs">
                  {selectedSingerLabel}
                </Badge>
              </div>

              <div className="space-y-2">
                <Label htmlFor="songTitle" className="text-lg font-semibold">
                  {copy.wizard.songTitleLabel}
                </Label>
                <Input
                  id="songTitle"
                  value={songTitle}
                  onChange={(event) => {
                    setSongTitle(event.target.value);
                    setIsTitleDirty(true);
                  }}
                  placeholder={copy.wizard.songTitlePlaceholder}
                  className="h-12 rounded-2xl border-border/60 bg-background/70 text-lg font-semibold"
                />
              </div>

              <div className="grid gap-6 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)]">
                <div className="space-y-3">
                  <p className="text-lg font-semibold text-muted-foreground">{copy.wizard.songDescription}</p>
                  <div className="space-y-4 rounded-2xl border border-border/60 bg-background/50 p-4">
                    <p className="text-sm text-muted-foreground">{draft.summary}</p>
                    <p className="text-sm font-medium text-muted-foreground">
                      {copy.wizard.vocalDirectionPrefix}: <span className="text-foreground">{draft.vocalDirection}</span>
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  <Label htmlFor="songLyrics" className="text-lg text-muted-foreground">
                    {copy.wizard.songLyricsLabel}
                  </Label>
                  <Textarea
                    id="songLyrics"
                    value={lyrics}
                    onChange={(event) => {
                      setLyrics(event.target.value);
                    }}
                    ref={lyricsRef}
                    className="h-full rounded-2xl border border-border/60 bg-background/70 font-mono text-base leading-relaxed resize-none overflow-hidden"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3 md:flex-row">
                <Input
                  value={refinePrompt}
                  onChange={(event) => setRefinePrompt(event.target.value)}
                  placeholder={copy.wizard.refinePlaceholder}
                  className="h-12 flex-1 rounded-2xl border-border/60 bg-background/70"
                />
                <Button
                  type="button"
                  variant="secondary"
                  className="rounded-2xl"
                  disabled={isRefining}
                  onClick={handleRefine}
                >
                  {isRefining ? copy.wizard.refineLoading : copy.wizard.refineButton}
                </Button>
              </div>

              {safeLyricsTrimmed && (
                <div className="space-y-4 rounded-2xl border border-border/60 bg-background/50 p-5">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h2 className="text-xl font-semibold text-foreground">{copy.wizard.promptTitle}</h2>
                      <p className="text-sm text-muted-foreground">{copy.wizard.promptHint}</p>
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      className="rounded-xl"
                      disabled={!promptResult}
                      onClick={handleCopyPrompt}
                    >
                      {copy.wizard.copyButton}
                    </Button>
                  </div>
                  {promptResult ? (
                    <>
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-lg font-semibold">
                          {songTitle.trim() || promptResult.title}
                        </h3>
                      </div>
                      <Textarea
                        value={promptResult.sunoPrompt}
                        onChange={(event) =>
                          setPromptResult((prev) =>
                            prev ? { ...prev, sunoPrompt: event.target.value } : prev
                          )
                        }
                        className="min-h-[420px] rounded-2xl border border-border/50 bg-background/60 text-sm leading-relaxed"
                      />
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">{copy.wizard.promptHint}</p>
                  )}
                </div>
              )}

            </CardContent>
          </Card>
        )}
      </div>
      {isGenerating && (
        <div className="pointer-events-none fixed bottom-6 right-6 z-40 flex items-center gap-3 rounded-2xl border border-border/60 bg-background/90 px-4 py-3 text-sm font-medium text-foreground shadow-panel-light backdrop-blur">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
          <span>{copy.wizard.generatingIndicator}</span>
        </div>
      )}
      {(toast || error) && (
        <div className="fixed bottom-6 left-1/2 z-50 flex w-full max-w-md -translate-x-1/2 flex-col gap-3 px-4">
          {toast && <ToastMessage message={toast} variant="success" onDismiss={() => setToast(null)} />}
          {error && <ToastMessage message={error} variant="error" onDismiss={() => setError(null)} />}
        </div>
      )}
    </>
  );
};

export default IdeationWizard;
