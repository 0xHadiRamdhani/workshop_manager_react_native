import WorkshopButton from '@/components/ui/WorkshopButton';
import WorkshopCard from '@/components/ui/WorkshopCard';
import { BorderRadius, Spacing, WorkshopColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { DatabaseService } from '@/services/database';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View
} from 'react-native';

export default function LoginScreen() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();
    const router = useRouter();

    const handleLogin = async () => {
        if (!username.trim() || !password.trim()) {
            Alert.alert('Error', 'Username dan password harus diisi');
            return;
        }

        setIsLoading(true);
        try {
            const success = await login(username.trim(), password.trim());

            if (success) {
                // Navigate to main app
                router.replace('/dashboard');
            } else {
                Alert.alert('Error', 'Username atau password salah');
            }
        } catch (error) {
            console.error('Login error:', error);
            Alert.alert('Error', 'Terjadi kesalahan saat login');
        } finally {
            setIsLoading(false);
        }
    };

    const initializeApp = async () => {
        try {
            await DatabaseService.initializeSampleData();
        } catch (error) {
            console.error('Error initializing app:', error);
        }
    };

    // Initialize sample data on first load
    React.useEffect(() => {
        initializeApp();
    }, []);

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.logoContainer}>
                    <View style={styles.logo}>
                        <Text style={styles.logoText}>🔧</Text>
                    </View>
                    <Text style={styles.title}>Workshop Manager</Text>
                    <Text style={styles.subtitle}>Manajemen Bengkel Motor</Text>
                </View>

                <WorkshopCard variant="elevated" padding="large">
                    <View style={styles.formContainer}>
                        <Text style={styles.formTitle}>Login</Text>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Username</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Masukkan username"
                                value={username}
                                onChangeText={setUsername}
                                autoCapitalize="none"
                                autoCorrect={false}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Password</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Masukkan password"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry
                                autoCapitalize="none"
                                autoCorrect={false}
                            />
                        </View>

                        <WorkshopButton
                            title="Login"
                            onPress={handleLogin}
                            loading={isLoading}
                            size="large"
                            containerStyle={styles.loginButton}
                        />

                        <View style={styles.divider}>
                            <View style={styles.dividerLine} />
                            <Text style={styles.dividerText}>ATAU</Text>
                            <View style={styles.dividerLine} />
                        </View>

                        <WorkshopButton
                            title="Login sebagai Admin"
                            variant="secondary"
                            onPress={() => {
                                setUsername('admin');
                                setPassword('admin123');
                            }}
                            size="medium"
                            containerStyle={styles.demoButton}
                        />

                        <WorkshopButton
                            title="Login sebagai Mekanik"
                            variant="outline"
                            onPress={() => {
                                setUsername('mekanik');
                                setPassword('mekanik123');
                            }}
                            size="medium"
                            containerStyle={styles.demoButton}
                        />
                    </View>
                </WorkshopCard>

                <Text style={styles.versionText}>Versi 1.0.0</Text>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: WorkshopColors.background,
    },
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: Spacing.lg,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    logo: {
        width: 80,
        height: 80,
        borderRadius: BorderRadius.full,
        backgroundColor: WorkshopColors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    logoText: {
        fontSize: 40,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: WorkshopColors.text,
        marginBottom: Spacing.xs,
    },
    subtitle: {
        fontSize: 16,
        color: WorkshopColors.textSecondary,
    },
    formContainer: {
        width: '100%',
    },
    formTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: WorkshopColors.text,
        marginBottom: Spacing.lg,
        textAlign: 'center',
    },
    inputGroup: {
        marginBottom: Spacing.md,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: WorkshopColors.text,
        marginBottom: Spacing.sm,
    },
    input: {
        backgroundColor: WorkshopColors.surface,
        borderWidth: 1,
        borderColor: WorkshopColors.border,
        borderRadius: BorderRadius.md,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.md,
        fontSize: 16,
        color: WorkshopColors.text,
    },
    loginButton: {
        marginTop: Spacing.md,
        marginBottom: Spacing.lg,
    },
    demoButton: {
        marginBottom: Spacing.sm,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: Spacing.lg,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: WorkshopColors.border,
    },
    dividerText: {
        marginHorizontal: Spacing.md,
        fontSize: 14,
        color: WorkshopColors.textSecondary,
        fontWeight: '600',
    },
    versionText: {
        textAlign: 'center',
        marginTop: Spacing.xl,
        fontSize: 14,
        color: WorkshopColors.textSecondary,
    },
});