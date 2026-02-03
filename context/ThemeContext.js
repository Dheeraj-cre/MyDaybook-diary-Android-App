import { createContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightTheme, darkTheme } from '../constants/theme';
import { useColorScheme } from 'react-native';

export const ThemeContext = createContext();

export function ThemeProvider({ children }) {
    const systemColorScheme = useColorScheme(); // Get system theme
    const [mode, setMode] = useState('light');
    const [isAutoMode, setIsAutoMode] = useState(false);

    useEffect(() => {
        loadThemePreference();
    }, []);

    // Auto-update theme when system theme changes (if auto mode enabled)
    useEffect(() => {
        if (isAutoMode && systemColorScheme) {
            setMode(systemColorScheme);
        }
    }, [systemColorScheme, isAutoMode]);

    const loadThemePreference = async () => {
        try {
            const savedMode = await AsyncStorage.getItem('theme');
            const savedAutoMode = await AsyncStorage.getItem('themeAutoMode');

            if (savedAutoMode === 'true') {
                setIsAutoMode(true);
                setMode(systemColorScheme || 'light');
            } else if (savedMode) {
                setMode(savedMode);
                setIsAutoMode(false);
            }
        } catch (error) {
            console.error('Error loading theme:', error);
        }
    };

    const toggleTheme = async () => {
        try {
            const newMode = mode === 'light' ? 'dark' : 'light';
            setMode(newMode);
            setIsAutoMode(false); // Disable auto mode when manually toggling
            await AsyncStorage.setItem('theme', newMode);
            await AsyncStorage.setItem('themeAutoMode', 'false');
        } catch (error) {
            console.error('Error saving theme:', error);
        }
    };

    const setThemeMode = async (newMode) => {
        try {
            setMode(newMode);
            setIsAutoMode(false);
            await AsyncStorage.setItem('theme', newMode);
            await AsyncStorage.setItem('themeAutoMode', 'false');
        } catch (error) {
            console.error('Error setting theme:', error);
        }
    };

    const enableAutoMode = async () => {
        try {
            setIsAutoMode(true);
            setMode(systemColorScheme || 'light');
            await AsyncStorage.setItem('themeAutoMode', 'true');
        } catch (error) {
            console.error('Error enabling auto mode:', error);
        }
    };

    const disableAutoMode = async () => {
        try {
            setIsAutoMode(false);
            await AsyncStorage.setItem('themeAutoMode', 'false');
            await AsyncStorage.setItem('theme', mode);
        } catch (error) {
            console.error('Error disabling auto mode:', error);
        }
    };

    const theme = mode === 'light' ? lightTheme : darkTheme;

    return (
        <ThemeContext.Provider
            value={{
                theme,
                mode,
                toggleTheme,
                setThemeMode,
                isAutoMode,
                enableAutoMode,
                disableAutoMode,
                systemColorScheme
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
}