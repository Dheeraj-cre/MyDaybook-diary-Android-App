import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StatusBar,
    RefreshControl,
    Animated,
} from 'react-native';
import { useContext, useEffect, useState, useCallback, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeContext } from '../../context/ThemeContext';
import { router } from 'expo-router';

export default function History() {
    const { theme, mode } = useContext(ThemeContext);
    const [entries, setEntries] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    // Animation values
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const headerSlide = useRef(new Animated.Value(-50)).current;

    const loadEntries = async () => {
        const data = await AsyncStorage.getItem('diaryEntries');
        if (!data) {
            setEntries([]);
            return;
        }

        const parsed = JSON.parse(data);

        // ✅ SAFETY: ensure array
        const list = Array.isArray(parsed) ? parsed : [];

        const formatted = list.map(entry => ({
            ...entry,
            preview: entry.text.slice(0, 120),
            wordCount: entry.text.trim().split(/\s+/).filter(Boolean).length,
        }));

        // newest first
        formatted.sort((a, b) => Number(b.id) - Number(a.id));
        setEntries(formatted);
    };

    useEffect(() => {
        loadEntries();

        // Entry animations
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.spring(headerSlide, {
                toValue: 0,
                tension: 50,
                friction: 8,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadEntries();
        setRefreshing(false);
    }, []);

    const AnimatedEntryCard = ({ item, index }) => {
        const scaleAnim = useRef(new Animated.Value(0)).current;
        const slideAnim = useRef(new Animated.Value(50)).current;

        useEffect(() => {
            Animated.parallel([
                Animated.spring(scaleAnim, {
                    toValue: 1,
                    tension: 50,
                    friction: 7,
                    delay: index * 50,
                    useNativeDriver: true,
                }),
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 400,
                    delay: index * 50,
                    useNativeDriver: true,
                }),
            ]).start();
        }, []);

        const handlePress = () => {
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
            ]).start(() => {
                router.push(`/history/${item.id}`);
            });
        };

        return (
            <Animated.View
                style={{
                    transform: [
                        { scale: scaleAnim },
                        { translateY: slideAnim },
                    ],
                    opacity: scaleAnim,
                }}
            >
                <TouchableOpacity
                    style={{
                        backgroundColor: theme.card,
                        marginHorizontal: 20,
                        marginBottom: 16,
                        borderRadius: 20,
                        padding: 20,
                        borderWidth: 1,
                        borderColor:
                            mode === 'dark'
                                ? 'rgba(255,255,255,0.08)'
                                : 'rgba(0,0,0,0.08)',
                        shadowColor: theme.primary,
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: mode === 'dark' ? 0.2 : 0.1,
                        shadowRadius: 8,
                        elevation: 3,
                    }}
                    activeOpacity={0.8}
                    onPress={handlePress}
                >
                    {/* Header with date and word count */}
                    <View
                        style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 12,
                        }}
                    >
                        <View style={{ flex: 1 }}>
                            <Text
                                style={{
                                    fontSize: 17,
                                    fontWeight: '700',
                                    color: theme.text,
                                    letterSpacing: -0.3,
                                }}
                            >
                                {item.date}
                            </Text>
                            <Text
                                style={{
                                    fontSize: 13,
                                    color:
                                        mode === 'dark'
                                            ? 'rgba(255,255,255,0.5)'
                                            : 'rgba(0,0,0,0.5)',
                                    marginTop: 2,
                                    fontWeight: '500',
                                }}
                            >
                                {item.time}
                            </Text>
                        </View>

                        {/* Word count badge */}
                        <View
                            style={{
                                backgroundColor: theme.primary + '20',
                                paddingHorizontal: 12,
                                paddingVertical: 6,
                                borderRadius: 16,
                            }}
                        >
                            <Text
                                style={{
                                    fontSize: 12,
                                    color: theme.primary,
                                    fontWeight: '700',
                                }}
                            >
                                {item.wordCount}w
                            </Text>
                        </View>
                    </View>

                    {/* Divider */}
                    <View
                        style={{
                            height: 1,
                            backgroundColor:
                                mode === 'dark'
                                    ? 'rgba(255,255,255,0.05)'
                                    : 'rgba(0,0,0,0.05)',
                            marginBottom: 12,
                        }}
                    />

                    {/* Preview text */}
                    <Text
                        style={{
                            fontSize: 15,
                            lineHeight: 22,
                            color:
                                mode === 'dark'
                                    ? 'rgba(255,255,255,0.7)'
                                    : 'rgba(0,0,0,0.7)',
                            fontWeight: '400',
                        }}
                        numberOfLines={3}
                    >
                        {item.preview}
                        {item.text.length > 120 && '...'}
                    </Text>

                    {/* Read more indicator */}
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            marginTop: 12,
                        }}
                    >
                        <Text
                            style={{
                                fontSize: 13,
                                color: theme.primary,
                                fontWeight: '600',
                            }}
                        >
                            Read more
                        </Text>
                        <Text
                            style={{
                                fontSize: 13,
                                color: theme.primary,
                                marginLeft: 4,
                                fontWeight: '600',
                            }}
                        >
                            →
                        </Text>
                    </View>
                </TouchableOpacity>
            </Animated.View>
        );
    };

    const renderEntry = ({ item, index }) => (
        <AnimatedEntryCard item={item} index={index} />
    );

    return (
        <>
            <StatusBar
                backgroundColor={theme.background}
                barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
            />

            <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
                {/* Animated Header */}
                <Animated.View
                    style={{
                        paddingHorizontal: 20,
                        paddingTop: 20,
                        paddingBottom: 16,
                        borderBottomWidth: 1,
                        borderBottomColor:
                            mode === 'dark'
                                ? 'rgba(255,255,255,0.1)'
                                : 'rgba(0,0,0,0.05)',
                        transform: [{ translateY: headerSlide }],
                        opacity: fadeAnim,
                    }}
                >
                    <View
                        style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                        }}
                    >
                        <View>
                            <Text
                                style={{
                                    fontSize: 32,
                                    fontWeight: '800',
                                    color: theme.text,
                                    letterSpacing: -1,
                                }}
                            >
                                My Journal
                            </Text>
                            <Text
                                style={{
                                    fontSize: 14,
                                    color:
                                        mode === 'dark'
                                            ? 'rgba(255,255,255,0.5)'
                                            : 'rgba(0,0,0,0.5)',
                                    marginTop: 4,
                                    fontWeight: '500',
                                }}
                            >
                                {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
                            </Text>
                        </View>

                        {/* Total entries badge */}
                        {entries.length > 0 && (
                            <View
                                style={{
                                    width: 56,
                                    height: 56,
                                    borderRadius: 28,
                                    backgroundColor: theme.primary + '15',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderWidth: 2,
                                    borderColor: theme.primary + '30',
                                }}
                            >
                                <Text
                                    style={{
                                        fontSize: 20,
                                        fontWeight: '800',
                                        color: theme.primary,
                                    }}
                                >
                                    {entries.length}
                                </Text>
                            </View>
                        )}
                    </View>
                </Animated.View>

                <Animated.View
                    style={{
                        flex: 1,
                        opacity: fadeAnim,
                    }}
                >
                    <FlatList
                        data={entries}
                        keyExtractor={(item) => item.id}
                        renderItem={renderEntry}
                        contentContainerStyle={{
                            paddingTop: 20,
                            paddingBottom: 40,
                            flexGrow: entries.length === 0 ? 1 : 0,
                        }}
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={onRefresh}
                                tintColor={theme.primary}
                                colors={[theme.primary]}
                            />
                        }
                        ListEmptyComponent={
                            <View
                                style={{
                                    flex: 1,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    paddingHorizontal: 40,
                                }}
                            >
                                <View
                                    style={{
                                        width: 120,
                                        height: 120,
                                        borderRadius: 60,
                                        backgroundColor:
                                            mode === 'dark'
                                                ? 'rgba(255,255,255,0.05)'
                                                : 'rgba(0,0,0,0.03)',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        marginBottom: 20,
                                    }}
                                >
                                    <Text style={{ fontSize: 64 }}>📔</Text>
                                </View>
                                <Text
                                    style={{
                                        fontSize: 24,
                                        fontWeight: '700',
                                        color: theme.text,
                                        marginBottom: 8,
                                    }}
                                >
                                    No entries yet
                                </Text>
                                <Text
                                    style={{
                                        fontSize: 15,
                                        color:
                                            mode === 'dark'
                                                ? 'rgba(255,255,255,0.5)'
                                                : 'rgba(0,0,0,0.5)',
                                        textAlign: 'center',
                                        lineHeight: 22,
                                    }}
                                >
                                    Start your journaling journey by creating your first entry
                                </Text>
                            </View>
                        }
                        showsVerticalScrollIndicator={false}
                    />
                </Animated.View>
            </SafeAreaView>
        </>
    );
}