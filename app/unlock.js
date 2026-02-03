import * as Crypto from 'expo-crypto';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Alert,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
    Animated
} from 'react-native';
import { useState, useContext, useRef, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { ThemeContext } from '../context/ThemeContext';

export default function Unlock() {
    const { theme, mode } = useContext(ThemeContext);

    const [input, setInput] = useState('');
    const [username, setUsername] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isUnlocking, setIsUnlocking] = useState(false);
    const [attempts, setAttempts] = useState(0);
    const shakeAnimation = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        loadUsername();
    }, []);

    const loadUsername = async () => {
        const name = await AsyncStorage.getItem('username');
        if (name) setUsername(name);
    };

    const shake = () => {
        Animated.sequence([
            Animated.timing(shakeAnimation, { toValue: 10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnimation, { toValue: -10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnimation, { toValue: 10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnimation, { toValue: 0, duration: 50, useNativeDriver: true })
        ]).start();
    };

    const unlock = async () => {
        if (!input) {
            Alert.alert('Password Required', 'Please enter your password to continue');
            return;
        }

        setIsUnlocking(true);

        // Get stored hash
        const savedHash = await AsyncStorage.getItem('passwordHash');

        if (!savedHash) {
            Alert.alert('Setup Required', 'No password found. Please set up your diary again.', [
                { text: 'OK', onPress: () => router.replace('/setup') }
            ]);
            setIsUnlocking(false);
            return;
        }

        // Hash entered password
        const inputHash = await Crypto.digestStringAsync(
            Crypto.CryptoDigestAlgorithm.SHA256,
            input
        );

        // Simulate brief delay for security feel
        await new Promise(resolve => setTimeout(resolve, 500));

        // Compare hashes
        if (inputHash === savedHash) {
            // Success
            router.replace('/(tabs)');
        } else {
            // Failure
            setAttempts(prev => prev + 1);
            shake();
            setInput('');
            setIsUnlocking(false);

            if (attempts >= 4) {
                Alert.alert(
                    'Too Many Attempts',
                    'If you\'ve forgotten your password, you may need to reset your diary.',
                    [
                        { text: 'Try Again', style: 'cancel' },
                        {
                            text: 'Reset Diary',
                            style: 'destructive',
                            onPress: () => {
                                Alert.alert(
                                    'Reset Diary?',
                                    'This will delete all your entries and settings. This cannot be undone.',
                                    [
                                        { text: 'Cancel', style: 'cancel' },
                                        {
                                            text: 'Reset',
                                            style: 'destructive',
                                            onPress: async () => {
                                                await AsyncStorage.clear();
                                                router.replace('/setup');
                                            }
                                        }
                                    ]
                                );
                            }
                        }
                    ]
                );
            } else {
                Alert.alert('Incorrect Password', 'Please try again');
            }
        }
    };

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
                edges={['top', 'bottom']}
            >
                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <View
                        style={{
                            flex: 1,
                            paddingHorizontal: 24,
                            justifyContent: 'center',
                        }}
                    >
                        {/* Diary Icon */}
                        <View
                            style={{
                                alignItems: 'center',
                                marginBottom: 48,
                            }}
                        >
                            <View
                                style={{
                                    width: 100,
                                    height: 100,
                                    borderRadius: 50,
                                    backgroundColor: mode === 'dark'
                                        ? 'rgba(255,255,255,0.1)'
                                        : 'rgba(0,0,0,0.05)',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: 24,
                                    shadowColor: '#000',
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.1,
                                    shadowRadius: 12,
                                    elevation: 4,
                                }}
                            >
                                <Text style={{ fontSize: 50 }}>🔒</Text>
                            </View>

                            <Text
                                style={{
                                    fontSize: 28,
                                    fontWeight: '700',
                                    color: theme.text,
                                    marginBottom: 8,
                                    letterSpacing: -0.5,
                                }}
                            >
                                Welcome Back
                            </Text>

                            {username && (
                                <Text
                                    style={{
                                        fontSize: 17,
                                        color: mode === 'dark'
                                            ? 'rgba(255,255,255,0.6)'
                                            : 'rgba(0,0,0,0.6)',
                                        fontWeight: '500',
                                    }}
                                >
                                    {username}
                                </Text>
                            )}
                        </View>

                        {/* Password Input */}
                        <Animated.View
                            style={{
                                transform: [{ translateX: shakeAnimation }],
                                marginBottom: 24,
                            }}
                        >
                            <View
                                style={{
                                    backgroundColor: theme.card,
                                    borderRadius: 16,
                                    borderWidth: 2,
                                    borderColor: mode === 'dark'
                                        ? 'rgba(255,255,255,0.08)'
                                        : 'rgba(0,0,0,0.08)',
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    paddingHorizontal: 18,
                                    shadowColor: '#000',
                                    shadowOffset: { width: 0, height: 2 },
                                    shadowOpacity: 0.06,
                                    shadowRadius: 8,
                                    elevation: 2,
                                }}
                            >
                                <Text style={{ fontSize: 22, marginRight: 12 }}>🔑</Text>
                                <TextInput
                                    secureTextEntry={!showPassword}
                                    placeholder="Enter your password"
                                    placeholderTextColor={
                                        mode === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)'
                                    }
                                    value={input}
                                    onChangeText={setInput}
                                    onSubmitEditing={unlock}
                                    returnKeyType="go"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    autoFocus={true}
                                    editable={!isUnlocking}
                                    style={{
                                        flex: 1,
                                        paddingVertical: 18,
                                        fontSize: 16,
                                        color: theme.text,
                                    }}
                                />
                                <TouchableOpacity
                                    onPress={() => setShowPassword(!showPassword)}
                                    style={{ padding: 4 }}
                                    activeOpacity={0.6}
                                    disabled={isUnlocking}
                                >
                                    <Text style={{ fontSize: 22 }}>
                                        {showPassword ? '👁️' : '👁️‍🗨️'}
                                    </Text>
                                </TouchableOpacity>
                            </View>

                            {/* Attempts Counter */}
                            {attempts > 0 && (
                                <View
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        marginTop: 12,
                                        paddingHorizontal: 4,
                                    }}
                                >
                                    <Text style={{ fontSize: 16, marginRight: 6 }}>⚠️</Text>
                                    <Text
                                        style={{
                                            fontSize: 13,
                                            color: '#FF9500',
                                        }}
                                    >
                                        {attempts} incorrect {attempts === 1 ? 'attempt' : 'attempts'}
                                    </Text>
                                </View>
                            )}
                        </Animated.View>

                        {/* Unlock Button */}
                        <TouchableOpacity
                            style={{
                                backgroundColor: isUnlocking
                                    ? (mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)')
                                    : theme.primary,
                                paddingVertical: 18,
                                borderRadius: 16,
                                alignItems: 'center',
                                marginBottom: 16,
                                shadowColor: theme.primary,
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: isUnlocking ? 0 : 0.3,
                                shadowRadius: 8,
                                elevation: isUnlocking ? 0 : 4,
                            }}
                            onPress={unlock}
                            activeOpacity={0.8}
                            disabled={isUnlocking}
                        >
                            <Text
                                style={{
                                    color: isUnlocking
                                        ? (mode === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)')
                                        : '#FFFFFF',
                                    fontSize: 17,
                                    fontWeight: '700',
                                    letterSpacing: 0.5,
                                }}
                            >
                                {isUnlocking ? 'Unlocking...' : 'Unlock Diary'}
                            </Text>
                        </TouchableOpacity>

                        {/* Forgot Password Link */}
                        <TouchableOpacity
                            style={{
                                alignItems: 'center',
                                paddingVertical: 12,
                            }}
                            onPress={() => {
                                Alert.alert(
                                    'Forgot Password?',
                                    'If you\'ve forgotten your password, you\'ll need to reset your diary. This will delete all entries.',
                                    [
                                        { text: 'Cancel', style: 'cancel' },
                                        {
                                            text: 'Reset Diary',
                                            style: 'destructive',
                                            onPress: async () => {
                                                await AsyncStorage.clear();
                                                router.replace('/setup');
                                            }
                                        }
                                    ]
                                );
                            }}
                        >
                            <Text
                                style={{
                                    fontSize: 15,
                                    color: theme.primary,
                                    fontWeight: '600',
                                }}
                            >
                                Forgot Password?
                            </Text>
                        </TouchableOpacity>

                        {/* Security Note */}
                        <View
                            style={{
                                position: 'absolute',
                                bottom: 40,
                                left: 24,
                                right: 24,
                                alignItems: 'center',
                            }}
                        >
                            <Text
                                style={{
                                    fontSize: 13,
                                    color: mode === 'dark'
                                        ? 'rgba(255,255,255,0.4)'
                                        : 'rgba(0,0,0,0.4)',
                                    textAlign: 'center',
                                    lineHeight: 20,
                                }}
                            >
                                🔐 Your thoughts are encrypted and protected
                            </Text>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </>
    );
}
