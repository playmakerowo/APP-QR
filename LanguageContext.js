import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LANGUAGE_KEY } from './storageKeys';
import { LANGUAGES, detectDeviceLanguage, translate } from './i18n';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
    const [language, setLanguageState] = useState(detectDeviceLanguage);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        (async () => {
            try {
                const stored = await AsyncStorage.getItem(LANGUAGE_KEY);
                const saved = stored ? JSON.parse(stored)?.language : null;
                if (LANGUAGES.includes(saved)) setLanguageState(saved);
            } catch (error) {
                console.error('Error loading language:', error);
            } finally {
                setIsLoaded(true);
            }
        })();
    }, []);

    const setLanguage = useCallback(async (next) => {
        if (!LANGUAGES.includes(next)) return;
        setLanguageState(next);
        try {
            await AsyncStorage.setItem(LANGUAGE_KEY, JSON.stringify({ language: next }));
        } catch (error) {
            console.error('Error saving language:', error);
        }
    }, []);

    const value = useMemo(
        () => ({
            language,
            setLanguage,
            t: (key, variables) => translate(language, key, variables),
        }),
        [language, setLanguage]
    );

    // Wait for the saved preference so the UI never flashes in the wrong language.
    if (!isLoaded) return null;

    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) throw new Error('useLanguage must be used within a LanguageProvider');
    return context;
}
