import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Alert,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
    ScrollView,
    Animated,
} from 'react-native';
import { useEffect, useState, useContext, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeContext } from '../../context/ThemeContext';

export default function Home() {
    const { theme, mode } = useContext(ThemeContext);

    const [text, setText] = useState('');
    const [dateLabel, setDateLabel] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const [wordCount, setWordCount] = useState(0);
    const [charCount, setCharCount] = useState(0);
    const [lastSaved, setLastSaved] = useState(null);

    // Animation values
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const cardScale = useRef(new Animated.Value(0.95)).current;
    const buttonScale = useRef(new Animated.Value(1)).current;
    const focusBorder = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Initial page animation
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
            Animated.spring(cardScale, {
                toValue: 1,
                tension: 50,
                friction: 7,
                delay: 200,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    useEffect(() => {
        const d = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        };
        setDateLabel(d.toLocaleDateString('en-US', options));
    }, []);

    useEffect(() => {
        const words = text.trim().split(/\s+/).filter(Boolean);
        setWordCount(words.length);
        setCharCount(text.length);
    }, [text]);

    useEffect(() => {
        // Animate border when focused
        Animated.timing(focusBorder, {
            toValue: isFocused ? 1 : 0,
            duration: 300,
            useNativeDriver: false,
        }).start();
    }, [isFocused]);

    // ✅ FINAL SAFE SAVE LOGIC (WITH MIGRATION)
    const saveEntry = async () => {
        if (!text.trim()) {
            Alert.alert('Empty Entry', 'Write something first');
            return;
        }

        // Button press animation
        Animated.sequence([
            Animated.timing(buttonScale, {
                toValue: 0.95,
                duration: 100,
                useNativeDriver: true,
            }),
            Animated.timing(buttonScale, {
                toValue: 1,
                duration: 100,
                useNativeDriver: true,
            }),
        ]).start();

        const raw = await AsyncStorage.getItem('diaryEntries');
        let entries = [];

        if (raw) {
            const parsed = JSON.parse(raw);

            // 🔒 SAFETY + AUTO MIGRATION
            if (Array.isArray(parsed)) {
                entries = parsed;
            } else if (typeof parsed === 'object') {
                entries = Object.entries(parsed).map(([date, oldText]) => ({
                    id: Date.now().toString() + Math.random(),
                    date,
                    time: '',
                    text: oldText,
                    wordCount: oldText.trim().split(/\s+/).filter(Boolean).length,
                }));
            }
        }

        const now = new Date();

        const newEntry = {
            id: Date.now().toString(),
            date: now.toISOString().split('T')[0],
            time: now.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
            }),
            text: text.trim(),
            wordCount,
        };

        entries.unshift(newEntry); // ✅ ALWAYS SAFE

        await AsyncStorage.setItem('diaryEntries', JSON.stringify(entries));

        setLastSaved(newEntry.time);
        setText('');
        Alert.alert('Saved ✓', 'Your thoughts are safe', [{ text: 'OK' }]);
    };

    const borderColor = focusBorder.interpolate({
        inputRange: [0, 1],
        outputRange: [
            mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
            theme.primary,
        ],
    });

    return (
        <>
            <StatusBar
                backgroundColor={theme.background}
                barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
            />

            <SafeAreaView
                style={{ flex: 1, backgroundColor: theme.background }}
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
                            borderBottomWidth: 1,
                            borderBottomColor:
                                mode === 'dark'
                                    ? 'rgba(255,255,255,0.08)'
                                    : 'rgba(0,0,0,0.05)',
                        }}
                    >
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                marginBottom: 12,
                            }}
                        >
                            <View style={{ flex: 1 }}>
                                <Text
                                    style={{
                                        fontSize: 32,
                                        fontWeight: '800',
                                        color: theme.text,
                                        marginBottom: 6,
                                        letterSpacing: -0.5,
                                    }}
                                >
                                    {dateLabel}
                                </Text>
                            </View>

                            {/* Decorative calendar icon */}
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
                                <Text style={{ fontSize: 28 }}>📝</Text>
                            </View>
                        </View>

                        {/* Stats Row */}
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 16,
                                paddingTop: 12,
                                borderTopWidth: 1,
                                borderTopColor:
                                    mode === 'dark'
                                        ? 'rgba(255,255,255,0.05)'
                                        : 'rgba(0,0,0,0.03)',
                            }}
                        >
                            <View style={{ flex: 1 }}>
                                <Text
                                    style={{
                                        fontSize: 11,
                                        color:
                                            mode === 'dark'
                                                ? 'rgba(255,255,255,0.4)'
                                                : 'rgba(0,0,0,0.4)',
                                        fontWeight: '600',
                                        textTransform: 'uppercase',
                                        letterSpacing: 0.5,
                                    }}
                                >
                                    Words
                                </Text>
                                <Text
                                    style={{
                                        fontSize: 20,
                                        color: theme.primary,
                                        fontWeight: '700',
                                        marginTop: 4,
                                    }}
                                >
                                    {wordCount}
                                </Text>
                            </View>

                            <View
                                style={{
                                    width: 1,
                                    height: 32,
                                    backgroundColor:
                                        mode === 'dark'
                                            ? 'rgba(255,255,255,0.05)'
                                            : 'rgba(0,0,0,0.05)',
                                }}
                            />

                            <View style={{ flex: 1 }}>
                                <Text
                                    style={{
                                        fontSize: 11,
                                        color:
                                            mode === 'dark'
                                                ? 'rgba(255,255,255,0.4)'
                                                : 'rgba(0,0,0,0.4)',
                                        fontWeight: '600',
                                        textTransform: 'uppercase',
                                        letterSpacing: 0.5,
                                    }}
                                >
                                    Characters
                                </Text>
                                <Text
                                    style={{
                                        fontSize: 20,
                                        color: theme.text,
                                        fontWeight: '700',
                                        marginTop: 4,
                                    }}
                                >
                                    {charCount}
                                </Text>
                            </View>

                            {lastSaved && (
                                <>
                                    <View
                                        style={{
                                            width: 1,
                                            height: 32,
                                            backgroundColor:
                                                mode === 'dark'
                                                    ? 'rgba(255,255,255,0.05)'
                                                    : 'rgba(0,0,0,0.05)',
                                        }}
                                    />

                                    <View style={{ flex: 1 }}>
                                        <Text
                                            style={{
                                                fontSize: 11,
                                                color:
                                                    mode === 'dark'
                                                        ? 'rgba(255,255,255,0.4)'
                                                        : 'rgba(0,0,0,0.4)',
                                                fontWeight: '600',
                                                textTransform: 'uppercase',
                                                letterSpacing: 0.5,
                                            }}
                                        >
                                            Last Saved
                                        </Text>
                                        <Text
                                            style={{
                                                fontSize: 14,
                                                color: '#10B981',
                                                fontWeight: '700',
                                                marginTop: 4,
                                            }}
                                        >
                                            {lastSaved}
                                        </Text>
                                    </View>
                                </>
                            )}
                        </View>
                    </View>

                    <KeyboardAvoidingView
                        style={{ flex: 1 }}
                        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    >
                        <ScrollView
                            style={{ flex: 1, paddingHorizontal: 20, paddingTop: 20 }}
                            contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                        >
                            {/* Animated Diary Card */}
                            <Animated.View
                                style={{
                                    transform: [{ scale: cardScale }],
                                }}
                            >
                                <Animated.View
                                    style={{
                                        backgroundColor: theme.card,
                                        borderRadius: 20,
                                        padding: 24,
                                        minHeight: 340,
                                        borderWidth: 2,
                                        borderColor: borderColor,
                                        shadowColor: isFocused ? theme.primary : '#000',
                                        shadowOffset: { width: 0, height: 4 },
                                        shadowOpacity: isFocused ? 0.15 : 0.05,
                                        shadowRadius: 12,
                                        elevation: isFocused ? 8 : 2,
                                    }}
                                >
                                    <TextInput
                                        multiline
                                        value={text}
                                        onChangeText={setText}
                                        onFocus={() => setIsFocused(true)}
                                        onBlur={() => setIsFocused(false)}
                                        placeholder="What's on your mind today? Pour your heart out..."
                                        placeholderTextColor={
                                            mode === 'dark'
                                                ? 'rgba(255,255,255,0.3)'
                                                : 'rgba(0,0,0,0.3)'
                                        }
                                        style={{
                                            flex: 1,
                                            fontSize: 17,
                                            lineHeight: 28,
                                            color: theme.text,
                                            textAlignVertical: 'top',
                                            fontWeight: '400',
                                        }}
                                        autoCapitalize="sentences"
                                        autoCorrect
                                    />
                                </Animated.View>
                            </Animated.View>

                            {/* Enhanced Save Button */}
                            <Animated.View
                                style={{
                                    marginTop: 20,
                                    transform: [{ scale: buttonScale }],
                                }}
                            >
                                <TouchableOpacity
                                    style={{
                                        backgroundColor: theme.primary,
                                        paddingVertical: 18,
                                        borderRadius: 16,
                                        alignItems: 'center',
                                        shadowColor: theme.primary,
                                        shadowOffset: { width: 0, height: 6 },
                                        shadowOpacity: 0.3,
                                        shadowRadius: 12,
                                        elevation: 8,
                                    }}
                                    onPress={saveEntry}
                                    activeOpacity={0.9}
                                >
                                    <Text
                                        style={{
                                            color: '#fff',
                                            fontSize: 17,
                                            fontWeight: '700',
                                            letterSpacing: 0.5,
                                        }}
                                    >
                                        💾 Save Entry
                                    </Text>
                                </TouchableOpacity>
                            </Animated.View>

                            {/* Helpful Tip */}
                            {!text && !lastSaved && (
                                <View
                                    style={{
                                        marginTop: 24,
                                        padding: 16,
                                        backgroundColor:
                                            mode === 'dark'
                                                ? 'rgba(255,255,255,0.03)'
                                                : 'rgba(0,0,0,0.02)',
                                        borderRadius: 12,
                                        borderLeftWidth: 3,
                                        borderLeftColor: theme.primary,
                                    }}
                                >
                                    <Text
                                        style={{
                                            fontSize: 13,
                                            color:
                                                mode === 'dark'
                                                    ? 'rgba(255,255,255,0.6)'
                                                    : 'rgba(0,0,0,0.6)',
                                            lineHeight: 20,
                                            fontWeight: '500',
                                        }}
                                    >
                                        💡 <Text style={{ fontWeight: '700' }}>Tip:</Text> Write freely
                                        without worry. Your entries are private and saved securely on your
                                        device.
                                    </Text>
                                </View>
                            )}
                        </ScrollView>
                    </KeyboardAvoidingView>
                </Animated.View>
            </SafeAreaView>
        </>
    );
}