import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Switch,
    StatusBar,
    Alert,
    Animated,
} from 'react-native';
import { useContext, useRef, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemeContext } from '../../context/ThemeContext';
import { router } from 'expo-router';

export default function Settings() {
    const { theme, mode, toggleTheme } = useContext(ThemeContext);

    // Animation values
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                tension: 50,
                friction: 8,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: () => router.replace('/unlock')
                }
            ]
        );
    };

    const SettingItem = ({
                             icon,
                             title,
                             subtitle,
                             onPress,
                             showArrow = true,
                             rightComponent,
                             index = 0
                         }) => {
        const scaleAnim = useRef(new Animated.Value(0)).current;
        const itemSlideAnim = useRef(new Animated.Value(50)).current;

        useEffect(() => {
            Animated.parallel([
                Animated.spring(scaleAnim, {
                    toValue: 1,
                    tension: 50,
                    friction: 7,
                    delay: index * 30,
                    useNativeDriver: true,
                }),
                Animated.timing(itemSlideAnim, {
                    toValue: 0,
                    duration: 400,
                    delay: index * 30,
                    useNativeDriver: true,
                }),
            ]).start();
        }, []);

        const handlePress = () => {
            if (onPress) {
                Animated.sequence([
                    Animated.timing(scaleAnim, {
                        toValue: 0.96,
                        duration: 100,
                        useNativeDriver: true,
                    }),
                    Animated.timing(scaleAnim, {
                        toValue: 1,
                        duration: 100,
                        useNativeDriver: true,
                    }),
                ]).start();
                onPress();
            }
        };

        return (
            <Animated.View
                style={{
                    transform: [
                        { scale: scaleAnim },
                        { translateY: itemSlideAnim },
                    ],
                    opacity: scaleAnim,
                }}
            >
                <TouchableOpacity
                    style={{
                        backgroundColor: theme.card,
                        borderRadius: 20,
                        padding: 20,
                        marginBottom: 12,
                        flexDirection: 'row',
                        alignItems: 'center',
                        borderWidth: 1,
                        borderColor: mode === 'dark'
                            ? 'rgba(255,255,255,0.08)'
                            : 'rgba(0,0,0,0.06)',
                        shadowColor: mode === 'dark' ? '#000' : theme.primary,
                        shadowOffset: { width: 0, height: 3 },
                        shadowOpacity: mode === 'dark' ? 0.15 : 0.05,
                        shadowRadius: 6,
                        elevation: 2,
                    }}
                    onPress={handlePress}
                    activeOpacity={onPress ? 0.8 : 1}
                    disabled={!onPress}
                >
                    {/* Icon with gradient background */}
                    {icon && (
                        <View
                            style={{
                                width: 52,
                                height: 52,
                                borderRadius: 16,
                                backgroundColor: mode === 'dark'
                                    ? 'rgba(255,255,255,0.08)'
                                    : theme.primary + '15',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginRight: 16,
                                borderWidth: 1,
                                borderColor: mode === 'dark'
                                    ? 'rgba(255,255,255,0.05)'
                                    : theme.primary + '20',
                            }}
                        >
                            <Text style={{ fontSize: 26 }}>{icon}</Text>
                        </View>
                    )}

                    {/* Content */}
                    <View style={{ flex: 1 }}>
                        <Text
                            style={{
                                fontSize: 17,
                                fontWeight: '700',
                                color: theme.text,
                                marginBottom: subtitle ? 4 : 0,
                                letterSpacing: -0.2,
                            }}
                        >
                            {title}
                        </Text>
                        {subtitle && (
                            <Text
                                style={{
                                    fontSize: 14,
                                    color: mode === 'dark'
                                        ? 'rgba(255,255,255,0.5)'
                                        : 'rgba(0,0,0,0.5)',
                                    lineHeight: 18,
                                    fontWeight: '500',
                                }}
                            >
                                {subtitle}
                            </Text>
                        )}
                    </View>

                    {/* Right Component */}
                    {rightComponent || (showArrow && (
                        <View
                            style={{
                                width: 28,
                                height: 28,
                                borderRadius: 14,
                                backgroundColor: mode === 'dark'
                                    ? 'rgba(255,255,255,0.05)'
                                    : 'rgba(0,0,0,0.03)',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <Text
                                style={{
                                    fontSize: 18,
                                    color: mode === 'dark'
                                        ? 'rgba(255,255,255,0.4)'
                                        : 'rgba(0,0,0,0.4)',
                                    fontWeight: '600',
                                }}
                            >
                                ›
                            </Text>
                        </View>
                    ))}
                </TouchableOpacity>
            </Animated.View>
        );
    };

    const SectionHeader = ({ title }) => (
        <View
            style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 12,
                marginTop: 28,
                paddingHorizontal: 4,
            }}
        >
            <View
                style={{
                    height: 3,
                    width: 24,
                    backgroundColor: theme.primary,
                    borderRadius: 2,
                    marginRight: 12,
                }}
            />
            <Text
                style={{
                    fontSize: 13,
                    fontWeight: '800',
                    color: mode === 'dark'
                        ? 'rgba(255,255,255,0.6)'
                        : 'rgba(0,0,0,0.6)',
                    textTransform: 'uppercase',
                    letterSpacing: 1.2,
                }}
            >
                {title}
            </Text>
        </View>
    );

    return (
        <>
            <StatusBar
                backgroundColor={theme.background}
                barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
            />

            <SafeAreaView
                style={{
                    flex: 1,
                    backgroundColor: theme.background,
                }}
                edges={['top']}
            >
                <Animated.View
                    style={{
                        flex: 1,
                        opacity: fadeAnim,
                        transform: [{ translateY: slideAnim }],
                    }}
                >
                    {/* Enhanced Header */}
                    <View
                        style={{
                            paddingHorizontal: 24,
                            paddingTop: 20,
                            paddingBottom: 24,
                            backgroundColor: theme.background,
                            borderBottomWidth: 1,
                            borderBottomColor: mode === 'dark'
                                ? 'rgba(255,255,255,0.08)'
                                : 'rgba(0,0,0,0.05)',
                        }}
                    >
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                            }}
                        >
                            <View style={{ flex: 1 }}>
                                <Text
                                    style={{
                                        fontSize: 36,
                                        fontWeight: '800',
                                        color: theme.text,
                                        letterSpacing: -1,
                                    }}
                                >
                                    Settings
                                </Text>
                                <Text
                                    style={{
                                        fontSize: 15,
                                        color: mode === 'dark'
                                            ? 'rgba(255,255,255,0.5)'
                                            : 'rgba(0,0,0,0.5)',
                                        marginTop: 6,
                                        fontWeight: '500',
                                    }}
                                >
                                    Personalize your diary experience
                                </Text>
                            </View>

                            {/* Decorative icon */}
                            <View
                                style={{
                                    width: 60,
                                    height: 60,
                                    borderRadius: 30,
                                    backgroundColor: theme.primary + '15',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderWidth: 2,
                                    borderColor: theme.primary + '30',
                                }}
                            >
                                <Text style={{ fontSize: 28 }}>⚙️</Text>
                            </View>
                        </View>
                    </View>

                    <ScrollView
                        style={{ flex: 1 }}
                        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
                        showsVerticalScrollIndicator={false}
                    >
                        {/* Appearance Section */}
                        <SectionHeader title="Appearance" />

                        <SettingItem
                            icon="🌓"
                            title="Dark Mode"
                            subtitle={`Currently using ${mode === 'light' ? 'Light' : 'Dark'} theme`}
                            showArrow={false}
                            index={0}
                            rightComponent={
                                <Switch
                                    value={mode === 'dark'}
                                    onValueChange={toggleTheme}
                                    trackColor={{
                                        false: mode === 'dark' ? '#3e3e3e' : '#e0e0e0',
                                        true: theme.primary
                                    }}
                                    thumbColor="#ffffff"
                                    ios_backgroundColor={mode === 'dark' ? '#3e3e3e' : '#e0e0e0'}
                                />
                            }
                        />

                        {/* Diary Settings Section */}
                        <SectionHeader title="Diary" />

                        <SettingItem
                            icon="📝"
                            title="Export Entries"
                            subtitle="Download all your diary entries"
                            onPress={() => Alert.alert('Export', 'Feature coming soon!')}
                            index={1}
                        />

                        <SettingItem
                            icon="🔒"
                            title="Privacy & Security"
                            subtitle="Manage your app lock settings"
                            onPress={() => Alert.alert('Privacy', 'Feature coming soon!')}
                            index={2}
                        />

                        <SettingItem
                            icon="🔔"
                            title="Reminders"
                            subtitle="Set daily writing reminders"
                            onPress={() => Alert.alert('Reminders', 'Feature coming soon!')}
                            index={3}
                        />

                        {/* Data Section */}
                        <SectionHeader title="Data & Storage" />

                        <SettingItem
                            icon="☁️"
                            title="Backup & Sync"
                            subtitle="Keep your entries safe in the cloud"
                            onPress={() => Alert.alert('Backup', 'Feature coming soon!')}
                            index={4}
                        />

                        <SettingItem
                            icon="📊"
                            title="Statistics"
                            subtitle="View your writing insights"
                            onPress={() => Alert.alert('Stats', 'Feature coming soon!')}
                            index={5}
                        />

                        {/* About Section */}
                        <SectionHeader title="About" />

                        <SettingItem
                            icon="ℹ️"
                            title="App Version"
                            subtitle="1.0.0"
                            showArrow={false}
                            index={6}
                        />

                        <SettingItem
                            icon="💬"
                            title="Send Feedback"
                            subtitle="Help us improve"
                            onPress={() => Alert.alert('Feedback', 'Feature coming soon!')}
                            index={7}
                        />

                        <SettingItem
                            icon="⭐"
                            title="Rate App"
                            subtitle="Share your experience"
                            onPress={() => Alert.alert('Rate', 'Thank you for your support!')}
                            index={8}
                        />

                        {/* Account Section */}
                        <SectionHeader title="Account" />

                        <Animated.View
                            style={{
                                transform: [{ scale: fadeAnim }],
                                opacity: fadeAnim,
                            }}
                        >
                            <TouchableOpacity
                                style={{
                                    backgroundColor: mode === 'dark'
                                        ? 'rgba(255,255,255,0.04)'
                                        : '#FFFFFF',
                                    borderRadius: 20,
                                    padding: 20,
                                    marginBottom: 12,
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    borderWidth: 1,
                                    borderColor: mode === 'dark'
                                        ? 'rgba(255,255,255,0.08)'
                                        : 'rgba(0,0,0,0.06)',
                                    shadowColor: '#000',
                                    shadowOffset: { width: 0, height: 3 },
                                    shadowOpacity: mode === 'dark' ? 0.15 : 0.05,
                                    shadowRadius: 6,
                                    elevation: 2,
                                }}
                                onPress={handleLogout}
                                activeOpacity={0.8}
                            >
                                <View
                                    style={{
                                        width: 52,
                                        height: 52,
                                        borderRadius: 16,
                                        backgroundColor: mode === 'dark'
                                            ? 'rgba(255,100,100,0.15)'
                                            : 'rgba(255,59,48,0.08)',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        marginRight: 16,
                                        borderWidth: 1,
                                        borderColor: mode === 'dark'
                                            ? 'rgba(255,100,100,0.2)'
                                            : 'rgba(255,59,48,0.15)',
                                    }}
                                >
                                    <Text style={{ fontSize: 26 }}>🚪</Text>
                                </View>

                                <View style={{ flex: 1 }}>
                                    <Text
                                        style={{
                                            fontSize: 17,
                                            fontWeight: '700',
                                            color: mode === 'dark'
                                                ? 'rgba(255,255,255,0.9)'
                                                : 'rgba(0,0,0,0.85)',
                                            marginBottom: 4,
                                            letterSpacing: -0.2,
                                        }}
                                    >
                                        Logout
                                    </Text>
                                    <Text
                                        style={{
                                            fontSize: 14,
                                            color: mode === 'dark'
                                                ? 'rgba(255,255,255,0.5)'
                                                : 'rgba(0,0,0,0.5)',
                                            fontWeight: '500',
                                        }}
                                    >
                                        Sign out of your account
                                    </Text>
                                </View>

                                <View
                                    style={{
                                        width: 28,
                                        height: 28,
                                        borderRadius: 14,
                                        backgroundColor: mode === 'dark'
                                            ? 'rgba(255,255,255,0.05)'
                                            : 'rgba(0,0,0,0.03)',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <Text
                                        style={{
                                            fontSize: 18,
                                            color: mode === 'dark'
                                                ? 'rgba(255,255,255,0.4)'
                                                : 'rgba(0,0,0,0.4)',
                                            fontWeight: '600',
                                        }}
                                    >
                                        ›
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        </Animated.View>
                    </ScrollView>
                </Animated.View>
            </SafeAreaView>
        </>
    );
}