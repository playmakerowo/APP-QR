import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightTheme, darkTheme } from './theme';
import { SETTINGS_KEY } from './storageKeys';

export const THEME_PREFERENCES = ['system', 'light', 'dark'];

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
    const systemScheme = useColorScheme();
    const [preference, setPreferenceState] = useState('system');
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        (async () => {
            try {
                const stored = await AsyncStorage.getItem(SETTINGS_KEY);
                const saved = stored ? JSON.parse(stored)?.themePreference : null;
                if (THEME_PREFERENCES.includes(saved)) setPreferenceState(saved);
            } catch (error) {
                console.error('Error loading settings:', error);
            } finally {
                setIsLoaded(true);
            }
        })();
    }, []);

    const setPreference = useCallback(async (next) => {
        if (!THEME_PREFERENCES.includes(next)) return;
        setPreferenceState(next);
        try {
            await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({ themePreference: next }));
        } catch (error) {
            console.error('Error saving settings:', error);
        }
    }, []);

    const isDark = (preference === 'system' ? systemScheme : preference) === 'dark';

    const value = useMemo(
        () => ({ theme: isDark ? darkTheme : lightTheme, isDark, preference, setPreference }),
        [isDark, preference, setPreference]
    );

    // Wait for the saved preference so the wrong theme never flashes on launch.
    if (!isLoaded) return null;

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme must be used within a ThemeProvider');
    return context;
}
