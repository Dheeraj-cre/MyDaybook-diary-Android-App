import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeProvider } from '../context/ThemeContext';

export default function RootLayout() {
    const [initialRoute, setInitialRoute] = useState<string | null>(null);

    useEffect(() => {
        const decideStartScreen = async () => {
            const isSetupDone = await AsyncStorage.getItem('isSetupDone');

            if (!isSetupDone) {
                setInitialRoute('setup');       // first time
            } else {
                setInitialRoute('unlock');      // every time app opens
            }
        };

        decideStartScreen();
    }, []);

    if (!initialRoute) return null;

    return (
        <ThemeProvider>
            <Stack
                initialRouteName={initialRoute}
                screenOptions={{ headerShown: false }}
            />
        </ThemeProvider>
    );
}
