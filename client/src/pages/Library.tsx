import React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { deleteProject, listProjects } from '../api/songService';
import { useAppLanguage } from '../context/AppLanguageContext';
import { translations } from '../locale/copy';
import { ProjectSummary } from '../types/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const formatTimestamp = (timestamp: string, locale: string) =>
    new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Europe/Zurich'
    }).format(parseApiTimestamp(timestamp));

const parseApiTimestamp = (value: string) => {
    // Server stores timestamps via SQLite CURRENT_TIMESTAMP (UTC) as: "YYYY-MM-DD HH:MM:SS".
    // JS may parse that as local time, which results in a 1-hour offset in CET.
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)) {
        return new Date(`${value.replace(' ', 'T')}Z`);
    }
    return new Date(value);
};

const Library = () => {
    const { language } = useAppLanguage();
    const copy = translations[language].library;
    const navigate = useNavigate();

    const [projects, setProjects] = useState<ProjectSummary[]>([]);
    const [isLoading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

    const loadProjects = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await listProjects();
            setProjects(data);
        } catch (err) {
            console.error(err);
            setError(copy.error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadProjects();
    }, []);

    useEffect(() => {
        if (error) {
            setError(copy.error);
        }
    }, [copy.error]);

    const locale = useMemo(() => (language === 'german' ? 'de-DE' : 'en-US'), [language]);

    const handleOpen = (projectId: number) => {
        navigate(`/?project=${projectId}`);
    };

    const handleDelete = async (projectId: number) => {
        try {
            setDeletingId(projectId);
            await deleteProject(projectId);
            setProjects((prev) => prev.filter((project) => project.id !== projectId));
        } catch (err) {
            console.error(err);
            setError(copy.error);
        } finally {
            setDeletingId(null);
            setPendingDeleteId(null);
        }
    };

    return (
        <Card className="border border-border/60 bg-card/90 p-8 shadow-panel-light dark:bg-card/80">
            <CardHeader className="space-y-2 p-0">
                <CardTitle className="text-2xl font-semibold">{copy.title}</CardTitle>
                <CardDescription className="text-base text-muted-foreground">{copy.hint}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 p-0 pt-6">
                {isLoading && (
                    <div className="rounded-xl border border-border/60 bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
                        {copy.loading}
                    </div>
                )}
                {error && (
                    <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
                        {error}
                    </div>
                )}

                {!isLoading && projects.length === 0 && (
                    <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-border/50 bg-background/40 px-6 py-8">
                        <p className="text-lg text-muted-foreground">{copy.empty}</p>
                        <Button onClick={() => navigate('/')} variant="secondary" className="rounded-full">
                            {copy.emptyCta}
                        </Button>
                    </div>
                )}

                {!isLoading && projects.length > 0 && (
                    <div className="grid gap-5 md:grid-cols-2">
                        {projects.map((project) => (
                            <div
                                key={project.id}
                                className="flex flex-col justify-between rounded-2xl border border-border/50 bg-background/60 p-5 shadow-sm backdrop-blur"
                            >
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <h2 className="text-lg font-semibold text-foreground">{project.title}</h2>
                                        <Badge variant="secondary" className="rounded-full px-3 py-0.5 text-xs">
                                            {translations[language].languageNames[project.language]}
                                        </Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        {copy.recipientLabel}: {project.recipient || '—'}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {copy.updatedLabel}: {formatTimestamp(project.updatedAt, locale)}
                                    </p>
                                </div>
                                <div className="mt-4 space-y-3">
                                    {pendingDeleteId === project.id ? (
                                        <div className="rounded-xl border border-border/60 bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
                                            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                                                <span>{copy.deleteConfirm}</span>
                                                <div className="flex gap-2">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        className="rounded-xl"
                                                        disabled={deletingId === project.id}
                                                        onClick={() => setPendingDeleteId(null)}
                                                    >
                                                        {copy.cancelButton}
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="delete"
                                                        className="rounded-xl"
                                                        disabled={deletingId === project.id}
                                                        onClick={() => handleDelete(project.id)}
                                                    >
                                                        {copy.confirmDeleteButton}
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-3">
                                            <Button
                                                type="button"
                                                className="flex-1 rounded-xl"
                                                onClick={() => handleOpen(project.id)}
                                                disabled={deletingId === project.id}
                                            >
                                                {copy.openButton}
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="delete"
                                                className="flex-1 rounded-xl"
                                                disabled={deletingId === project.id}
                                                onClick={() => setPendingDeleteId(project.id)}
                                            >
                                                {copy.deleteButton}
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default Library;
