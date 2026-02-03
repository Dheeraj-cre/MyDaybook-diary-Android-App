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
    ScrollView
} from 'react-native';
import { useState, useContext } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { ThemeContext } from '../context/ThemeContext';

export default function Setup() {
    const { theme, mode } = useContext(ThemeContext);

    const [username, setUsername] = useState('');
    const [pass, setPass] = useState('');
    const [confirm, setConfirm] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [focusedField, setFocusedField] = useState(null);

    // Password strength checker
    const getPasswordStrength = (password) => {
        if (!password) return { strength: 0, label: '', color: '' };

        let strength = 0;
        if (password.length >= 8) strength++;
        if (password.length >= 12) strength++;
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^a-zA-Z0-9]/.test(password)) strength++;

        if (strength <= 2) return {
            strength: 33,
            label: 'Weak',
            color: '#FF3B30'
        };
        if (strength <= 3) return {
            strength: 66,
            label: 'Medium',
            color: '#FF9500'
        };
        return {
            strength: 100,
            label: 'Strong',
            color: '#34C759'
        };
    };

    const passwordStrength = getPasswordStrength(pass);

    const createDiary = async () => {
        // Validation
        if (!username || !pass || !confirm) {
            Alert.alert('Missing Information', 'Please fill in all fields to continue');
            return;
        }

        if (username.length < 3) {
            Alert.alert('Invalid Username', 'Username must be at least 3 characters');
            return;
        }

        if (pass.length < 6) {
            Alert.alert('Weak Password', 'Password must be at least 6 characters for security');
            return;
        }

        if (pass !== confirm) {
            Alert.alert('Password Mismatch', 'Passwords do not match. Please try again.');
            return;
        }

        // Hash password
        const passwordHash = await Crypto.digestStringAsync(
            Crypto.CryptoDigestAlgorithm.SHA256,
            pass
        );

        // Store credentials
        await AsyncStorage.multiSet([
            ['username', username],
            ['passwordHash', passwordHash],
            ['isSetupDone', 'true']
        ]);

        Alert.alert(
            'Welcome! 🎉',
            `Your diary is ready, ${username}. Keep your password safe!`,
            [{ text: 'Continue', onPress: () => router.replace('/unlock') }]
        );
    };

    const InputField = ({
                            icon,
                            placeholder,
                            value,
                            onChangeText,
                            secureTextEntry = false,
                            showToggle = false,
                            showState = false,
                            onToggleShow,
                            fieldName
                        }) => {
        const isFocused = focusedField === fieldName;

        return (
            <View
                style={{
                    backgroundColor: theme.card,
                    borderRadius: 14,
                    borderWidth: 2,
                    borderColor: isFocused
                        ? theme.primary
                        : mode === 'dark'
                            ? 'rgba(255,255,255,0.08)'
                            : 'rgba(0,0,0,0.08)',
                    marginBottom: 16,
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: 16,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: isFocused ? 4 : 2 },
                    shadowOpacity: isFocused ? 0.08 : 0.04,
                    shadowRadius: isFocused ? 8 : 4,
                    elevation: isFocused ? 3 : 1,
                }}
            >
                <Text style={{ fontSize: 20, marginRight: 12 }}>{icon}</Text>
                <TextInput
                    placeholder={placeholder}
                    placeholderTextColor={
                        mode === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)'
                    }
                    value={value}
                    onChangeText={onChangeText}
                    secureTextEntry={secureTextEntry && !showState}
                    autoCapitalize={secureTextEntry ? 'none' : 'words'}
                    autoCorrect={false}
                    onFocus={() => setFocusedField(fieldName)}
                    onBlur={() => setFocusedField(null)}
                    style={{
                        flex: 1,
                        paddingVertical: 16,
                        fontSize: 16,
                        color: theme.text,
                    }}
                />
                {showToggle && (
                    <TouchableOpacity
                        onPress={onToggleShow}
                        style={{ padding: 4 }}
                        activeOpacity={0.6}
                    >
                        <Text style={{ fontSize: 20 }}>
                            {showState ? '👁️' : '👁️‍🗨️'}
                        </Text>
                    </TouchableOpacity>
                )}
            </View>
        );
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
                edges={['top']}
            >
                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <ScrollView
                        contentContainerStyle={{
                            flexGrow: 1,
                            paddingHorizontal: 24,
                            paddingTop: 40,
                            paddingBottom: 40,
                        }}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                    >
                        {/* Header Section */}
                        <View style={{ marginBottom: 40 }}>
                            <View
                                style={{
                                    width: 80,
                                    height: 80,
                                    borderRadius: 40,
                                    backgroundColor: mode === 'dark'
                                        ? 'rgba(255,255,255,0.1)'
                                        : 'rgba(0,0,0,0.05)',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: 20,
                                }}
                            >
                                <Text style={{ fontSize: 40 }}>📔</Text>
                            </View>

                            <Text
                                style={{
                                    fontSize: 32,
                                    fontWeight: '700',
                                    color: theme.text,
                                    marginBottom: 8,
                                    letterSpacing: -0.5,
                                }}
                            >
                                Create Your Diary
                            </Text>
                            <Text
                                style={{
                                    fontSize: 16,
                                    color: mode === 'dark'
                                        ? 'rgba(255,255,255,0.6)'
                                        : 'rgba(0,0,0,0.6)',
                                    lineHeight: 24,
                                }}
                            >
                                A private space for your thoughts, protected by your personal password
                            </Text>
                        </View>

                        {/* Input Fields */}
                        <View style={{ marginBottom: 24 }}>
                            <InputField
                                icon="👤"
                                placeholder="Choose a username"
                                value={username}
                                onChangeText={setUsername}
                                fieldName="username"
                            />

                            <InputField
                                icon="🔒"
                                placeholder="Create a password"
                                value={pass}
                                onChangeText={setPass}
                                secureTextEntry={true}
                                showToggle={true}
                                showState={showPassword}
                                onToggleShow={() => setShowPassword(!showPassword)}
                                fieldName="password"
                            />

                            {/* Password Strength Indicator */}
                            {pass.length > 0 && (
                                <View style={{ marginTop: -8, marginBottom: 16, paddingHorizontal: 4 }}>
                                    <View
                                        style={{
                                            flexDirection: 'row',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            marginBottom: 6,
                                        }}
                                    >
                                        <Text
                                            style={{
                                                fontSize: 12,
                                                color: mode === 'dark'
                                                    ? 'rgba(255,255,255,0.5)'
                                                    : 'rgba(0,0,0,0.5)',
                                            }}
                                        >
                                            Password Strength
                                        </Text>
                                        <Text
                                            style={{
                                                fontSize: 12,
                                                fontWeight: '600',
                                                color: passwordStrength.color,
                                            }}
                                        >
                                            {passwordStrength.label}
                                        </Text>
                                    </View>
                                    <View
                                        style={{
                                            height: 4,
                                            backgroundColor: mode === 'dark'
                                                ? 'rgba(255,255,255,0.1)'
                                                : 'rgba(0,0,0,0.1)',
                                            borderRadius: 2,
                                            overflow: 'hidden',
                                        }}
                                    >
                                        <View
                                            style={{
                                                width: `${passwordStrength.strength}%`,
                                                height: '100%',
                                                backgroundColor: passwordStrength.color,
                                                borderRadius: 2,
                                            }}
                                        />
                                    </View>
                                </View>
                            )}

                            <InputField
                                icon="✓"
                                placeholder="Confirm password"
                                value={confirm}
                                onChangeText={setConfirm}
                                secureTextEntry={true}
                                showToggle={true}
                                showState={showConfirm}
                                onToggleShow={() => setShowConfirm(!showConfirm)}
                                fieldName="confirm"
                            />

                            {/* Password Match Indicator */}
                            {confirm.length > 0 && (
                                <View
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        marginTop: -8,
                                        paddingHorizontal: 4,
                                    }}
                                >
                                    <Text style={{ fontSize: 16, marginRight: 6 }}>
                                        {pass === confirm ? '✅' : '⚠️'}
                                    </Text>
                                    <Text
                                        style={{
                                            fontSize: 12,
                                            color: pass === confirm
                                                ? '#34C759'
                                                : '#FF9500',
                                        }}
                                    >
                                        {pass === confirm
                                            ? 'Passwords match'
                                            : 'Passwords do not match'}
                                    </Text>
                                </View>
                            )}
                        </View>

                        {/* Security Tips */}
                        <View
                            style={{
                                backgroundColor: mode === 'dark'
                                    ? 'rgba(255,255,255,0.05)'
                                    : 'rgba(0,0,0,0.03)',
                                borderRadius: 12,
                                padding: 16,
                                marginBottom: 24,
                            }}
                        >
                            <Text
                                style={{
                                    fontSize: 13,
                                    fontWeight: '600',
                                    color: theme.text,
                                    marginBottom: 8,
                                }}
                            >
                                💡 Security Tips
                            </Text>
                            <Text
                                style={{
                                    fontSize: 13,
                                    color: mode === 'dark'
                                        ? 'rgba(255,255,255,0.6)'
                                        : 'rgba(0,0,0,0.6)',
                                    lineHeight: 20,
                                }}
                            >
                                • Use at least 8 characters{'\n'}
                                • Mix uppercase and lowercase letters{'\n'}
                                • Include numbers and symbols{'\n'}
                                • Don't use common words or phrases
                            </Text>
                        </View>

                        {/* Create Button */}
                        <TouchableOpacity
                            style={{
                                backgroundColor: theme.primary,
                                paddingVertical: 18,
                                borderRadius: 14,
                                alignItems: 'center',
                                shadowColor: theme.primary,
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.3,
                                shadowRadius: 8,
                                elevation: 4,
                            }}
                            onPress={createDiary}
                            activeOpacity={0.8}
                        >
                            <Text
                                style={{
                                    color: '#FFFFFF',
                                    fontSize: 17,
                                    fontWeight: '700',
                                    letterSpacing: 0.5,
                                }}
                            >
                                Create My Diary
                            </Text>
                        </TouchableOpacity>

                        {/* Footer Note */}
                        <Text
                            style={{
                                fontSize: 13,
                                color: mode === 'dark'
                                    ? 'rgba(255,255,255,0.4)'
                                    : 'rgba(0,0,0,0.4)',
                                textAlign: 'center',
                                marginTop: 24,
                                lineHeight: 20,
                            }}
                        >
                            Your password is encrypted and stored securely on your device. Make sure to remember it!
                        </Text>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </>
    );
}