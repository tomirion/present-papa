import { LyricLanguage, SongBrief } from '../types/api';

interface WizardCopy {
    songBriefTitle: string;
    songBriefHint: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    subjectDescriptorLabel: string;
    subjectDescriptorPlaceholder: string;
    occasionLabel: string;
    occasionPlaceholder: string;
    aboutLabel: string;
    aboutPlaceholder: string;
    extraLabel: string;
    extraPlaceholder: string;
    genreLabel: string;
    genrePlaceholder: string;
    genreOptionsLabel: string;
    singerLabel: string;
    singerReminderLabel: string;
    traitsLabel: string;
    traitsHint: string;
    traitsPlaceholder: string;
    traitsOptionsLabel: string;
    languageLabel: string;
    submitLabel: string;
    submitLoading: string;
    updateBothLabel: string;
    updatePromptLabel: string;
    workspaceTitle: string;
    workspaceHint: string;
    songDescription: string;
    songLyricsLabel: string;
    songTitleLabel: string;
    songTitlePlaceholder: string;
    untitledProjectName: string;
    vocalDirectionPrefix: string;
    refinePlaceholder: string;
    refineButton: string;
    refineLoading: string;
    promptTitle: string;
    promptHint: string;
    promptButton: string;
    promptLoading: string;
    generatingIndicator: string;
    copyButton: string;
    copyLyricsButton: string;
    promptSongTitleLabel: string;
    saveProjectButton: string;
    saveProjectLoading: string;
    projectStatusSavedPrefix: string;
    projectStatusUnsaved: string;
    projectLoading: string;
    errors: {
        briefIncomplete: string;
        draftFailed: string;
        refineMissing: string;
        refineFailed: string;
        lyricsMissing: string;
        promptFailed: string;
        projectLoadFailed: string;
        projectSaveFailed: string;
        providerOverloaded: string;
    };
    toasts: {
        copied: string;
        ready: string;
        clipboardMissing: string;
        copyFailed: string;
        lyricsCopied: string;
        projectSaved: string;
        projectUpdated: string;
        projectLoaded: string;
    };
    traitSuggestions: string[];
    genreSuggestions: string[];
    defaultTrait: string;
    defaultGenre: string;
    singerOptions: Array<{ value: SongBrief['singerGender']; label: string }>;
}

interface SettingsCopy {
    title: string;
    hint: string;
    aiProviderLabel: string;
    aiProviderHelp: string;
    themeLabel: string;
    themeHelp: string;
    themeLight: string;
    themeDark: string;
    providerOptions: {
        openai: string;
        google: string;
    };
    openAiLabel: string;
    openAiPlaceholder: string;
    googleLabel: string;
    googlePlaceholder: string;
    statusStored: string;
    statusMissing: string;
    appLanguageLabel: string;
    appLanguageHelp: string;
    saveLabel: string;
    savingLabel: string;
    loadError: string;
    saveSuccess: string;
    saveFail: string;
}

interface LibraryCopy {
    title: string;
    hint: string;
    empty: string;
    emptyCta: string;
    recipientLabel: string;
    updatedLabel: string;
    languageLabel: string;
    openButton: string;
    deleteButton: string;
    deleteConfirm: string;
    cancelButton: string;
    confirmDeleteButton: string;
    loading: string;
    error: string;
}

interface UiCopy {
    brand: string;
    navPrompt: string;
    navSettings: string;
    navLibrary: string;
    wizard: WizardCopy;
    settings: SettingsCopy;
    library: LibraryCopy;
    languageNames: Record<LyricLanguage, string>;
}

const sharedSingerValues: SongBrief['singerGender'][] = ['non-binary', 'female', 'male'];

export const translations: Record<LyricLanguage, UiCopy> = {
    english: {
        brand: 'Suno Prompt Studio',
        navPrompt: 'Prompt Studio',
        navSettings: 'Settings',
        navLibrary: 'Library',
        languageNames: {
            english: 'English',
            german: 'Deutsch'
        },
        wizard: {
            songBriefTitle: 'Song Information',
            songBriefHint:
                'Please give details about the song you want to create. Who is it for? What is it about? How should the song sound? These details power the lyric draft and the final Suno prompt.  Mandatory fields are marked with an asterisk (*)',
            subjectLabel: 'Who is this for?*',
            subjectPlaceholder: 'e.g., Maya',
            subjectDescriptorLabel: 'Provide some information about them*',
            subjectDescriptorPlaceholder: 'friend, family member, golf enthusiast, coffee-obsessed…',
            occasionLabel: 'Occasion',
            occasionPlaceholder: 'Birthday, graduation, wedding toast…',
            aboutLabel: 'What should the song be about?*',
            aboutPlaceholder: 'Paint a quick picture, add memories, places, inside jokes.',
            extraLabel: 'Extra notes',
            extraPlaceholder: 'Optional: pacing, lines you already love.',
            genreLabel: 'Genre category',
            genrePlaceholder: 'Type or blend genres, reference artists, or moods',
            genreOptionsLabel: 'Pick a genre or provide your own',
            singerLabel: 'Singer voice',
            singerReminderLabel: 'Selected voice',
            traitsLabel: 'Music traits and textures',
            traitsHint: 'Choose or Describe the energy using commas or line breaks.',
            traitsPlaceholder: 'Playful, grounded, adventurous…',
            traitsOptionsLabel: 'Add quick music traits',
            languageLabel: 'Lyric language',
            submitLabel: 'Generate Song Text',
            submitLoading: 'Weaving lyrics…',
            updateBothLabel: 'Update Suno + Lyrics',
            updatePromptLabel: 'Only Update Prompt',
            workspaceTitle: 'Lyric Workspace',
            workspaceHint:
                'Edit the draft freely or let AI refine it with an extra instruction. Hint: If you want a new suno prompt that reflects these changes, be sure to regenerate it above.',
            songDescription: 'Description of the song',
            songLyricsLabel: 'Song Lyrics',
            songTitleLabel: 'Song Title',
            songTitlePlaceholder: 'Give the song a name',
            untitledProjectName: 'Untitled song',
            vocalDirectionPrefix: 'Vocal direction',
            refinePlaceholder: 'Add a refinement prompt — e.g., “make the bridge more energetic”',
            refineButton: 'Refine with AI',
            refineLoading: 'Polishing…',
            promptTitle: 'Suno Prompt',
            promptHint:
                'The final prompt is shown here - you can edit it directly. Use the copy button whenever you are ready.',
            promptButton: 'Generate Suno Prompt',
            promptLoading: 'Summarizing…',
            generatingIndicator: 'AI is working on your song…',
            copyButton: 'Copy Suno prompt',
            copyLyricsButton: 'Copy lyrics',
            promptSongTitleLabel: 'Song title',
            saveProjectButton: 'Save to library',
            saveProjectLoading: 'Saving project…',
            projectStatusSavedPrefix: 'Last saved',
            projectStatusUnsaved: 'Unsaved draft',
            projectLoading: 'Loading project…',
            errors: {
                briefIncomplete: 'Please complete the mandatory fields before generating lyrics.',
                draftFailed: 'Unable to compose lyrics. Double-check your AI credentials in Settings.',
                refineMissing: 'Add a short refinement prompt first.',
                refineFailed: 'Refinement failed. Try simplifying your instruction.',
                lyricsMissing: 'Finish the lyrics before generating a Suno prompt.',
                promptFailed: 'Could not summarize the Suno prompt. Please try again.',
                projectLoadFailed: 'Unable to load the project. It may have been removed.',
                projectSaveFailed: 'Could not store the project. Please try again.',
                providerOverloaded: 'AI provider is overloaded. Switch providers in Settings or try again later.'
            },
            toasts: {
                copied: 'Prompt copied to clipboard',
                ready: 'Prompt ready — copy it below.',
                clipboardMissing: 'Clipboard not available in this browser.',
                copyFailed: 'Unable to copy automatically.',
                lyricsCopied: 'Lyrics copied to clipboard.',
                projectSaved: 'Project saved to your library.',
                projectUpdated: 'Project updated.',
                projectLoaded: 'Project loaded from your library.'
            },
            traitSuggestions: ['Playful', 'Grounded', 'Adventurous', 'Empathetic', 'Fearless', 'Dreamy', 'Analytical', 'Sweet'],
            genreSuggestions: ['Pop', 'Rap', 'Indie', 'Schlager', 'RnB', 'Electronic', 'Rock', 'Country', 'Jazz', 'Classical', 'Hip-Hop'],
            defaultTrait: '',
            defaultGenre: '',
            singerOptions: sharedSingerValues.map((value) => ({
                value,
                label:
                    value === 'female'
                        ? 'Female vocal'
                        : value === 'male'
                            ? 'Male vocal'
                            : 'No specific voice'
            }))
        },
        settings: {
            title: 'AI Settings',
            hint:
                'Store the API keys used for lyric writing and Suno prompt creation. Keys are stored on the server. You can update them anytime.',
            aiProviderLabel: 'AI Provider',
            aiProviderHelp: 'Choose the provider used for lyric ideation.',
            themeLabel: 'Color theme',
            themeHelp: 'Switch the studio UI between light and dark surfaces.',
            themeLight: 'Light',
            themeDark: 'Dark',
            providerOptions: {
                openai: 'OpenAI (ChatGPT)',
                google: 'Google Gemini'
            },
            openAiLabel: 'OpenAI API Key',
            openAiPlaceholder: 'sk-...',
            googleLabel: 'Google API Key',
            googlePlaceholder: 'AI Studio key',
            statusStored: 'Stored on server',
            statusMissing: 'Not saved yet',
            appLanguageLabel: 'App language',
            appLanguageHelp: 'Controls the language of the app',
            saveLabel: 'Save Settings',
            savingLabel: 'Saving…',
            loadError: 'Unable to load settings from server',
            saveSuccess: 'Settings saved successfully.',
            saveFail: 'Failed to save settings.'
        },
        library: {
            title: 'Project Library',
            hint: 'Every save captures the full song information, lyrics, and draft context so you can revisit ideas anytime.',
            empty: 'No saved projects yet.',
            emptyCta: 'Start a new project',
            recipientLabel: 'For',
            updatedLabel: 'Updated',
            languageLabel: 'Language',
            openButton: 'Open in studio',
            deleteButton: 'Delete',
            deleteConfirm: 'Delete this project permanently?',
            cancelButton: 'Cancel',
            confirmDeleteButton: 'Delete',
            loading: 'Loading saved projects…',
            error: 'Unable to load your library. Try again later.'
        }
    },
    german: {
        brand: 'Suno Prompt Studio',
        navPrompt: 'Prompt-Studio',
        navSettings: 'Einstellungen',
        navLibrary: 'Bibliothek',
        languageNames: {
            english: 'English',
            german: 'Deutsch'
        },
        wizard: {
            songBriefTitle: 'Song Informationen',
            songBriefHint:
                'Beschreibe, den Song, den du erstellen möchtest. Für wen ist er? Worum soll es gehen? Wie soll der Song klingen? Diese Angaben helfen der KI, einen passenden Songtext und den finalen Suno-Prompt zu erstellen. Pflichtfelder sind mit einem Sternchen (*) markiert.',
            subjectLabel: 'Für wen ist der Song?*',
            subjectPlaceholder: 'z. B. Maya',
            subjectDescriptorLabel: 'Gib einige Informationen über die Person an*',
            subjectDescriptorPlaceholder: 'Freund, Familie, Golf liebhaber, Kaffee-Fan …',
            occasionLabel: 'Anlass',
            occasionPlaceholder: 'Birthday, Abschlussfeier, Hochzeitsrede …',
            aboutLabel: 'Worüber soll der Song sein?*',
            aboutPlaceholder: 'Skizziere Erinnerungen, Orte oder Insider-Witze.',
            extraLabel: 'Weitere Hinweise',
            extraPlaceholder: 'Optional: gewünschtes Tempo oder Zeilen, die du liebst.',
            genreLabel: 'Genre Kategorie',
            genrePlaceholder: 'Wähle Genres aus oder gebe eigene ein',
            genreOptionsLabel: 'Genre auswählen',
            singerLabel: 'Stimmcharakter',
            singerReminderLabel: 'Gewählte Stimme',
            traitsLabel: 'Musikalische Eigenschaften',
            traitsHint: 'Wähle oder beschreibe die Energie mit Kommas oder Zeilenumbrüchen.',
            traitsPlaceholder: 'Verspielt, geerdet, abenteuerlustig …',
            traitsOptionsLabel: 'Musikalische Eigenschaften hinzufügen',
            languageLabel: 'Sprache der Lyrics',
            submitLabel: 'Songtext erzeugen',
            submitLoading: 'Texte werden generiert…',
            updateBothLabel: 'Suno & Lyrics aktualisieren',
            updatePromptLabel: 'Nur Prompt aktualisieren',
            workspaceTitle: 'Lyric-Workspace',
            workspaceHint:
                'Bearbeite den Entwurf frei oder lass die KI ihn mit einer zusätzlichen Anweisung verfeinern. Hinweis: Wenn du einen neuen Suno-Prompt möchtest, der diese Änderungen widerspiegelt, erstelle ihn oben neu.',
            songDescription: 'Beschreibung des Songs',
            songLyricsLabel: 'Songtext',
            songTitleLabel: 'Songtitel',
            songTitlePlaceholder: 'Gib dem Song einen Namen',
            untitledProjectName: 'Unbenannter Song',
            vocalDirectionPrefix: 'Vocal-Direction',
            refinePlaceholder: 'Kurzer Verfeinerungs-Prompt – z. B. „mach die Bridge energetischer“',
            refineButton: 'Mit KI verfeinern',
            refineLoading: 'Feinschliff…',
            promptTitle: 'Suno-Prompt',
            promptHint:
                'Anbei der finale Prompt - Änderungen sind direkt im Feld möglich. Nutze den Kopier-Button, wenn du bereit bist.',
            promptButton: 'Suno-Prompt erzeugen',
            promptLoading: 'Fasse zusammen…',
            generatingIndicator: 'KI arbeitet am Song…',
            copyButton: 'Suno-Prompt kopieren',
            copyLyricsButton: 'Songtext kopieren',
            promptSongTitleLabel: 'Songtitel',
            saveProjectButton: 'In Bibliothek speichern',
            saveProjectLoading: 'Speichere Projekt…',
            projectStatusSavedPrefix: 'Zuletzt gespeichert',
            projectStatusUnsaved: 'Noch nicht gespeichert',
            projectLoading: 'Projekt wird geladen…',
            errors: {
                briefIncomplete: 'Bitte fülle die verpflichteten Felder aus, bevor du Lyrics erzeugst.',
                draftFailed: 'Lyrics konnten nicht erstellt werden. Prüfe deine AI-Zugangsdaten in den Einstellungen.',
                refineMissing: 'Füge zuerst einen kurzen Verfeinerungs-Prompt hinzu.',
                refineFailed: 'Verfeinerung fehlgeschlagen. Formuliere deine Anweisung einfacher.',
                lyricsMissing: 'Schließe den Songtext ab, bevor du den Suno-Prompt erzeugst.',
                promptFailed: 'Suno-Prompt konnte nicht zusammengefasst werden. Versuche es erneut.',
                projectLoadFailed: 'Projekt konnte nicht geladen werden. Vielleicht wurde es gelöscht.',
                projectSaveFailed: 'Projekt konnte nicht gespeichert werden. Versuch es erneut.',
                providerOverloaded: 'AI-Anbieter ist überlastet. Wechsel in den Einstellungen den Anbieter oder versuche es später erneut.'
            },
            toasts: {
                copied: 'Prompt in die Zwischenablage kopiert',
                ready: 'Prompt ist bereit – kopiere ihn unten.',
                clipboardMissing: 'Keine Zwischenablage in diesem Browser verfügbar.',
                copyFailed: 'Automatisches Kopieren nicht möglich.',
                lyricsCopied: 'Songtext in die Zwischenablage kopiert.',
                projectSaved: 'Projekt in deiner Bibliothek gespeichert.',
                projectUpdated: 'Projekt aktualisiert.',
                projectLoaded: 'Projekt aus der Bibliothek geladen.'
            },
            traitSuggestions: ['Verspielt', 'Erdig', 'Abenteuerlustig', 'Empathisch', 'Furchtlos', 'Träumerisch', 'Analytisch', 'Süß'],
            genreSuggestions: ['Pop', 'Rap', 'Schlager', 'Indie', 'RnB', 'Elektronisch', 'Rock', 'Country', 'Jazz', 'Klassik', 'Hip-Hop'],
            defaultTrait: '',
            defaultGenre: '',
            singerOptions: sharedSingerValues.map((value) => ({
                value,
                label:
                    value === 'female'
                        ? 'Weibliche Stimme'
                        : value === 'male'
                            ? 'Männliche Stimme'
                            : 'Keine bestimmte Stimme'
            }))
        },
        settings: {
            title: 'AI-Einstellungen',
            hint:
                'Speichere hier die API-Schlüssel für Lyrics und Suno-Prompts. Die Keys werden auf dem Server gespeichert und können jederzeit aktualisiert werden.',
            aiProviderLabel: 'AI-Anbieter',
            aiProviderHelp: 'Wähle, welcher Anbieter für die Text-Ideen genutzt wird.',
            themeLabel: 'Farbschema',
            themeHelp: 'Wechsle zwischen hellem und dunklem Studio.',
            themeLight: 'Hell',
            themeDark: 'Dunkel',
            providerOptions: {
                openai: 'OpenAI (ChatGPT)',
                google: 'Google Gemini'
            },
            openAiLabel: 'OpenAI-API-Schlüssel',
            openAiPlaceholder: 'sk-...',
            googleLabel: 'Google-API-Schlüssel',
            googlePlaceholder: 'AI-Studio-Key',
            statusStored: 'Auf dem Server gespeichert',
            statusMissing: 'Noch nicht gespeichert',
            appLanguageLabel: 'App-Sprache',
            appLanguageHelp: 'Steuert die Sprache der App',
            saveLabel: 'Einstellungen speichern',
            savingLabel: 'Speichere…',
            loadError: 'Einstellungen konnten nicht geladen werden',
            saveSuccess: 'Einstellungen erfolgreich gespeichert.',
            saveFail: 'Einstellungen konnten nicht gespeichert werden.'
        },
        library: {
            title: 'Projektbibliothek',
            hint: 'Jede Speicherung umfasst Song Information, Lyrics und Kontext – so kannst du Ideen jederzeit wieder aufgreifen.',
            empty: 'Noch keine Projekte gespeichert.',
            emptyCta: 'Neues Projekt starten',
            recipientLabel: 'Für',
            updatedLabel: 'Aktualisiert',
            languageLabel: 'Sprache',
            openButton: 'Im Studio öffnen',
            deleteButton: 'Löschen',
            deleteConfirm: 'Dieses Projekt dauerhaft löschen?',
            cancelButton: 'Abbrechen',
            confirmDeleteButton: 'Löschen',
            loading: 'Bibliothek wird geladen…',
            error: 'Bibliothek konnte nicht geladen werden. Versuch es später erneut.'
        }
    }
};
