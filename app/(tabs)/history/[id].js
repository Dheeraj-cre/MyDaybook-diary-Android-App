import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StatusBar,
    ScrollView,
    Animated,
    Dimensions,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState, useContext, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemeContext } from '../../../context/ThemeContext';

const { width } = Dimensions.get('window');

export default function Entry() {
    const { id } = useLocalSearchParams();
    const { theme, mode } = useContext(ThemeContext);

    const [entry, setEntry] = useState(null);
    const [text, setText] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    // Animation values
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const buttonScale = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        loadEntry();
    }, []);

    useEffect(() => {
        // Entry animation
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
    }, [entry]);

    const loadEntry = async () => {
        const data = await AsyncStorage.getItem('diaryEntries');
        if (!data) return;

        const entries = JSON.parse(data);
        const found = entries.find(e => e.id === id);

        if (found) {
            setEntry(found);
            setText(found.text);
        }
    };

    const saveEdit = async () => {
        const data = await AsyncStorage.getItem('diaryEntries');
        if (!data) return;

        const updated = JSON.parse(data).map(e =>
            e.id === id
                ? {
                    ...e,
                    text,
                    wordCount: text.trim().split(/\s+/).filter(Boolean).length,
                }
                : e
        );

        await AsyncStorage.setItem('diaryEntries', JSON.stringify(updated));

        setIsEditing(false);
        router.back();
    };

    const handleButtonPress = () => {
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

        isEditing ? saveEdit() : setIsEditing(true);
    };

    if (!entry) return null;

    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
    const charCount = text.length;

    return (
        <>
            <StatusBar
                backgroundColor={theme.background}
                barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
            />

            <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
                <Animated.View
                    style={{
                        flex: 1,
                        opacity: fadeAnim,
                        transform: [{ translateY: slideAnim }],
                    }}
                >
                    {/* Header with gradient effect */}
                    <View
                        style={{
                            padding: 20,
                            borderBottomWidth: 1,
                            borderBottomColor:
                                mode === 'dark'
                                    ? 'rgba(255,255,255,0.1)'
                                    : 'rgba(0,0,0,0.05)',
                        }}
                    >
                        <TouchableOpacity
                            onPress={() => router.back()}
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                paddingVertical: 8,
                                paddingRight: 12,
                                alignSelf: 'flex-start',
                            }}
                            activeOpacity={0.7}
                        >
                            <Text
                                style={{
                                    color: theme.primary,
                                    fontSize: 16,
                                    fontWeight: '600',
                                }}
                            >
                                ← Back
                            </Text>
                        </TouchableOpacity>

                        <View
                            style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                marginTop: 12,
                            }}
                        >
                            <View style={{ flex: 1 }}>
                                <Text
                                    style={{
                                        fontSize: 26,
                                        fontWeight: '800',
                                        color: theme.text,
                                        letterSpacing: -0.5,
                                    }}
                                >
                                    {entry.date}
                                </Text>

                                <Text
                                    style={{
                                        fontSize: 14,
                                        marginTop: 6,
                                        color:
                                            mode === 'dark'
                                                ? 'rgba(255,255,255,0.6)'
                                                : 'rgba(0,0,0,0.5)',
                                        fontWeight: '500',
                                    }}
                                >
                                    {entry.time}
                                </Text>
                            </View>

                            {/* Word count badge */}
                            <View
                                style={{
                                    backgroundColor:
                                        mode === 'dark'
                                            ? 'rgba(255,255,255,0.1)'
                                            : 'rgba(0,0,0,0.05)',
                                    paddingHorizontal: 12,
                                    paddingVertical: 6,
                                    borderRadius: 20,
                                    marginTop: 4,
                                }}
                            >
                                <Text
                                    style={{
                                        fontSize: 12,
                                        color: theme.primary,
                                        fontWeight: '700',
                                    }}
                                >
                                    {wordCount} words
                                </Text>
                            </View>
                        </View>

                        {/* Stats bar - only show when editing */}
                        {isEditing && (
                            <Animated.View
                                style={{
                                    flexDirection: 'row',
                                    marginTop: 16,
                                    paddingTop: 16,
                                    borderTopWidth: 1,
                                    borderTopColor:
                                        mode === 'dark'
                                            ? 'rgba(255,255,255,0.05)'
                                            : 'rgba(0,0,0,0.03)',
                                    gap: 16,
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
                                        Characters
                                    </Text>
                                    <Text
                                        style={{
                                            fontSize: 18,
                                            color: theme.text,
                                            fontWeight: '700',
                                            marginTop: 4,
                                        }}
                                    >
                                        {charCount}
                                    </Text>
                                </View>

                                <View
                                    style={{
                                        width: 1,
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
                                        Words
                                    </Text>
                                    <Text
                                        style={{
                                            fontSize: 18,
                                            color: theme.text,
                                            fontWeight: '700',
                                            marginTop: 4,
                                        }}
                                    >
                                        {wordCount}
                                    </Text>
                                </View>
                            </Animated.View>
                        )}
                    </View>

                    {/* Content with enhanced styling */}
                    <ScrollView
                        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
                        showsVerticalScrollIndicator={false}
                    >
                        <View
                            style={{
                                backgroundColor:
                                    mode === 'dark'
                                        ? 'rgba(255,255,255,0.02)'
                                        : 'rgba(0,0,0,0.01)',
                                borderRadius: 16,
                                padding: 20,
                                borderWidth: 1,
                                borderColor:
                                    mode === 'dark'
                                        ? 'rgba(255,255,255,0.05)'
                                        : 'rgba(0,0,0,0.03)',
                            }}
                        >
                            {isEditing ? (
                                <TextInput
                                    multiline
                                    value={text}
                                    onChangeText={setText}
                                    autoFocus
                                    textAlignVertical="top"
                                    placeholder="Write your thoughts..."
                                    placeholderTextColor={
                                        mode === 'dark'
                                            ? 'rgba(255,255,255,0.3)'
                                            : 'rgba(0,0,0,0.3)'
                                    }
                                    style={{
                                        fontSize: 17,
                                        lineHeight: 28,
                                        color: theme.text,
                                        minHeight: 300,
                                        fontWeight: '400',
                                    }}
                                />
                            ) : (
                                <Text
                                    style={{
                                        fontSize: 17,
                                        lineHeight: 28,
                                        color: theme.text,
                                        fontWeight: '400',
                                    }}
                                >
                                    {entry.text}
                                </Text>
                            )}
                        </View>
                    </ScrollView>

                    {/* Floating Action Button */}
                    <View
                        style={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            right: 0,
                            padding: 20,
                            paddingTop: 12,
                            backgroundColor: theme.background,
                            borderTopWidth: 1,
                            borderTopColor:
                                mode === 'dark'
                                    ? 'rgba(255,255,255,0.1)'
                                    : 'rgba(0,0,0,0.05)',
                        }}
                    >
                        <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                            <TouchableOpacity
                                style={{
                                    backgroundColor: theme.primary,
                                    paddingVertical: 16,
                                    borderRadius: 16,
                                    alignItems: 'center',
                                    shadowColor: theme.primary,
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.3,
                                    shadowRadius: 8,
                                    elevation: 8,
                                }}
                                onPress={handleButtonPress}
                                activeOpacity={0.9}
                            >
                                <Text
                                    style={{
                                        color: '#fff',
                                        fontSize: 17,
                                        fontWeight: '700',
                                        letterSpacing: 0.3,
                                    }}
                                >
                                    {isEditing ? '✓ Save Changes' : '✏️ Edit Entry'}
                                </Text>
                            </TouchableOpacity>
                        </Animated.View>
                    </View>
                </Animated.View>
            </SafeAreaView>
        </>
    );
}