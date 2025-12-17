import Router from 'express';
import { z } from 'zod';

import { ProjectsRepository, ProjectRecord } from '../db/repositories/projectsRepository';
import { SongBrief, SongDraft, SunoPromptResult } from '../types/openai';
import { briefSchema } from './validators/briefSchema';

const songDraftSchema = z.object({
    title: z.string(),
    lyrics: z.string(),
    summary: z.string(),
    hookIdeas: z.array(z.string()),
    vocalDirection: z.string()
});

const sunoPromptSchema = z.object({
    sunoPrompt: z.string(),
    title: z.string(),
    vibeTags: z.array(z.string()),
    vocalDirection: z.string()
});

const projectPayloadSchema = z.object({
    title: z.string().min(2).max(160),
    brief: briefSchema,
    lyrics: z.string().min(10),
    draft: songDraftSchema.optional(),
    prompt: sunoPromptSchema.optional()
});

const parseBrief = (record: ProjectRecord): SongBrief => JSON.parse(record.brief);
const parseDraft = (record: ProjectRecord): SongDraft | undefined =>
    record.draft ? JSON.parse(record.draft) : undefined;
const parsePrompt = (record: ProjectRecord): SunoPromptResult | undefined =>
    record.prompt ? JSON.parse(record.prompt) : undefined;

const formatRecipient = (brief: SongBrief) => {
    const descriptor = brief.subjectDescriptor?.trim();
    return descriptor ? `${brief.subjectName} · ${descriptor}` : brief.subjectName;
};

const toSummary = (record: ProjectRecord) => {
    const brief = parseBrief(record);
    return {
        id: record.id,
        title: record.title,
        recipient: formatRecipient(brief),
        language: brief.language,
        createdAt: record.created_at,
        updatedAt: record.updated_at
    };
};

const toDetail = (record: ProjectRecord) => ({
    ...toSummary(record),
    brief: parseBrief(record),
    lyrics: record.lyrics,
    draft: parseDraft(record),
    prompt: parsePrompt(record)
});

export const createProjectsRouter = (projectsRepository: ProjectsRepository) => {
    const router = Router();

    router.get('/', (_req, res) => {
        const projects = projectsRepository.list().map(toSummary);
        return res.json({ projects });
    });

    router.get('/:id', (req, res) => {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) {
            return res.status(400).json({ error: 'Invalid project id' });
        }

        const project = projectsRepository.findById(id);
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        return res.json(toDetail(project));
    });

    router.post('/', (req, res) => {
        const parsed = projectPayloadSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({ error: parsed.error.flatten() });
        }

        try {
            const created = projectsRepository.create(parsed.data);
            return res.status(201).json(toDetail(created));
        } catch (error) {
            console.error('[ProjectsRouter] Failed to store project', error);
            return res.status(500).json({ error: 'Unable to store project' });
        }
    });

    router.put('/:id', (req, res) => {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) {
            return res.status(400).json({ error: 'Invalid project id' });
        }

        const parsed = projectPayloadSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({ error: parsed.error.flatten() });
        }

        const existing = projectsRepository.findById(id);
        if (!existing) {
            return res.status(404).json({ error: 'Project not found' });
        }

        try {
            const updated = projectsRepository.update(id, parsed.data);
            if (!updated) {
                return res.status(500).json({ error: 'Unable to update project' });
            }
            return res.json(toDetail(updated));
        } catch (error) {
            console.error('[ProjectsRouter] Failed to update project', error);
            return res.status(500).json({ error: 'Unable to update project' });
        }
    });

    router.delete('/:id', (req, res) => {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) {
            return res.status(400).json({ error: 'Invalid project id' });
        }

        projectsRepository.delete(id);
        return res.status(204).send();
    });

    return router;
};
