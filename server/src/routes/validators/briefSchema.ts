import { z } from 'zod';

export const trimOptional = (limit: number) =>
    z
        .string()
        .max(limit)
        .optional()
        .transform((value) => {
            const trimmed = value?.trim();
            return trimmed ? trimmed : undefined;
        });

// Tokenize a freeform string into meaningful parts (commas or newlines)
const tokenize = (input?: string) =>
    input
        ? input
            .split(/[\,\n]/)
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

// Accept either a string or an array; pick first token as genre, default to 'Unspecified'
const sanitizeGenre = z
    .preprocess((value) => {
        if (typeof value === 'string') return tokenize(value)[0] ?? '';
        if (Array.isArray(value)) return String((value as unknown[])[0] ?? '');
        return '';
    }, z.string().max(160).optional())
    .transform((value) => {
        const v = value?.trim();
        return v && v.length >= 3 ? v : 'Unspecified';
    });

// Accept comma/newline-separated strings or arrays and normalize to string[]
const sanitizeTraits = z
    .preprocess((value) => {
        if (typeof value === 'string') return tokenize(value);
        if (Array.isArray(value)) return value as unknown[];
        return [];
    }, z.array(z.string().min(2)).max(8).optional())
    .transform((value) => (value && value.length ? value : []));

export const briefSchema = z.object({
    subjectName: z.string().min(2, 'Please add a name or nickname'),
    subjectDescriptor: trimOptional(160),
    occasion: trimOptional(160),
    aboutPerson: z.string().min(10, 'Tell us a sentence or two about them'),
    personalityTraits: sanitizeTraits,
    genre: sanitizeGenre,
    singerGender: z.enum(['male', 'female', 'non-binary']),
    language: z.enum(['english', 'german']),
    extraNotes: trimOptional(400)
}).transform((data) => {
    // Ensure traits do not duplicate the selected genre
    const g = data.genre?.toLowerCase();
    if (!g || g === 'unspecified') return data;
    return {
        ...data,
        personalityTraits: data.personalityTraits.filter((t) => t.toLowerCase() !== g)
    };
});
