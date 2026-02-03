import { Tabs } from 'expo-router';
import { useContext } from 'react';
import { ThemeContext } from '../../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { Platform, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
    const { theme, mode } = useContext(ThemeContext);
    const insets = useSafeAreaInsets();

    const tabBarHeight = Platform.OS === 'ios' ? 56 : 60;
    const totalTabBarHeight = tabBarHeight + insets.bottom;

    return (
        <Tabs
            screenOptions={{
                headerShown: false,

                tabBarStyle: {
                    height: totalTabBarHeight,
                    paddingBottom: insets.bottom,
                    paddingTop: 8,
                    backgroundColor: theme.card,

                    ...Platform.select({
                        ios: {
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: -2 },
                            shadowOpacity: 0.08,
                            shadowRadius: 10,
                        },
                        android: {
                            elevation: 14,
                            borderTopWidth: StyleSheet.hairlineWidth,
                            borderTopColor:
                                mode === 'dark'
                                    ? 'rgba(255,255,255,0.08)'
                                    : 'rgba(0,0,0,0.06)',
                        },
                    }),
                },

                tabBarActiveTintColor: theme.primary,
                tabBarInactiveTintColor:
                    mode === 'dark'
                        ? 'rgba(255,255,255,0.45)'
                        : 'rgba(0,0,0,0.45)',

                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: '600',
                    letterSpacing: 0.3,
                    marginBottom: 4,
                },

                tabBarIconStyle: {
                    marginTop: -2,
                },

                tabBarHideOnKeyboard: true,
                tabBarAllowFontScaling: false,

                sceneStyle: {
                    backgroundColor: theme.background,
                },
            }}
        >
            {/* 📔 Diary */}
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Diary',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? 'book' : 'book-outline'}
                            size={focused ? 26 : 24}
                            color={color}
                        />
                    ),
                }}
            />

            {/* 🗓 History */}
            <Tabs.Screen
                name="history"
                options={{
                    title: 'History',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? 'calendar' : 'calendar-outline'}
                            size={focused ? 26 : 24}
                            color={color}
                        />
                    ),
                }}
            />

            {/* ⚙️ Settings */}
            <Tabs.Screen
                name="settings"
                options={{
                    title: 'Settings',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? 'settings' : 'settings-outline'}
                            size={focused ? 26 : 24}
                            color={color}
                        />
                    ),
                }}
            />

            {/* 🔒 HIDDEN DETAIL SCREEN (IMPORTANT FIX) */}
            <Tabs.Screen
                name="history/[id]"
                options={{
                    href: null,                 // ❌ hide from tab bar
                    tabBarStyle: { display: 'none' }, // 🧼 hide tabs on detail screen
                }}
            />
        </Tabs>
    );
}
