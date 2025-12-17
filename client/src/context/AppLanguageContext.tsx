import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';

import { getSettings } from '../api/songService';
import { LyricLanguage } from '../types/api';

interface AppLanguageContextValue {
    language: LyricLanguage;
    setLanguage: (value: LyricLanguage) => void;
    refreshLanguage: () => Promise<void>;
    loading: boolean;
}

const AppLanguageContext = createContext<AppLanguageContextValue | undefined>(undefined);

export const AppLanguageProvider = ({ children }: { children: ReactNode }) => {
    const [language, setLanguage] = useState<LyricLanguage>('english');
    const [loading, setLoading] = useState(true);

    const refreshLanguage = async () => {
        try {
            const settings = await getSettings();
            setLanguage(settings.appLanguage);
        } catch (error) {
            console.error('Unable to load app language', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void refreshLanguage();
    }, []);

    const value = useMemo(
        () => ({
            language,
            setLanguage,
            refreshLanguage,
            loading
        }),
        [language, loading]
    );

    return <AppLanguageContext.Provider value={value}>{children}</AppLanguageContext.Provider>;
};

export const useAppLanguage = () => {
    const context = useContext(AppLanguageContext);
    if (!context) {
        throw new Error('useAppLanguage must be used within an AppLanguageProvider');
    }
    return context;
};
