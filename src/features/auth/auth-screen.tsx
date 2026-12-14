
import { useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View
} from 'react-native';

import {
    loginUser,
    registerUser,
    resetPassword
} from './auth-service';

export default function AuthScreen() {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isRegistering, setIsRegistering] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    async function handleAuth() {

        setError('');
        setMessage('');

        if (!email.trim() || !password) {
            setError('Completa todos los campos.');
            return;
        }

        if (password.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres.');
            return;
        }

        setLoading(true);

        try {
            if (isRegistering) {
                await registerUser(email, password);
            } else {
                await loginUser(email, password);
            }
        } catch {
            setError(
                isRegistering
                    ? 'No fue posible registrar la cuenta.'
                    : 'No fue posible iniciar sesión. Revisa tus credenciales y conexión.'
            );
        } finally {
            setLoading(false);
        }
    }

    async function handleResetPassword() {

        setError('');
        setMessage('');

        if (!email.trim()) {
            setError('Ingresa tu correo electrónico.');
            return;
        }

        setLoading(true);

        try {
            await resetPassword(email);

            setMessage(
                'Si existe una cuenta asociada, recibirás un correo para recuperar tu contraseña.'
            );
        } catch {
            setError('No fue posible realizar la solicitud.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <ScrollView contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled">

            <Text style={styles.logo}>MisEventos</Text>

            <Text style={styles.subtitle}>
                Reporta incidentes en tu ciudad.
            </Text>

            <View style={styles.card}>

                <Text style={styles.title}>
                    {isRegistering
                        ? 'Crear cuenta'
                        : 'Iniciar sesión'}
                </Text>

                <Text style={styles.label}>
                    Correo electrónico
                </Text>

                <TextInput
                    style={styles.input}
                    placeholder="usuario@correo.cl"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!loading}
                    accessibilityLabel="Correo electrónico"
                />

                <Text style={styles.label}>
                    Contraseña
                </Text>

                <TextInput
                    style={styles.input}
                    placeholder="Ingresa tu contraseña"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    editable={!loading}
                    accessibilityLabel="Contraseña"
                />

                {error !== '' && (
                    <Text style={styles.error}>{error}</Text>
                )}

                {message !== '' && (
                    <Text style={styles.success}>{message}</Text>
                )}

                <Pressable
                    style={[
                        styles.button,
                        loading && styles.disabled
                    ]}
                    onPress={handleAuth}
                    disabled={loading}
                    accessibilityRole="button"
                >
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.buttonText}>
                            {isRegistering
                                ? 'Registrarse'
                                : 'Ingresar'}
                        </Text>
                    )}
                </Pressable>

                <Pressable
                    disabled={loading}
                    onPress={() => {
                        setIsRegistering(!isRegistering);
                        setError('');
                        setMessage('');
                    }}
                >
                    <Text style={styles.link}>
                        {isRegistering
                            ? '¿Ya tienes cuenta? Inicia sesión'
                            : '¿No tienes cuenta? Regístrate'}
                    </Text>
                </Pressable>

                {!isRegistering && (
                    <Pressable
                        onPress={handleResetPassword}
                        disabled={loading}
                    >
                        <Text style={styles.link}>
                            ¿Olvidaste tu contraseña?
                        </Text>
                    </Pressable>
                )}

            </View>

        </ScrollView>
    );
}

const styles = StyleSheet.create({

    container: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
        backgroundColor: '#F8F7F2'
    },

    logo: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#263D30',
        textAlign: 'center'
    },

    subtitle: {
        fontSize: 15,
        color: '#666666',
        textAlign: 'center',
        marginTop: 8,
        marginBottom: 30
    },

    card: {
        backgroundColor: '#FFFFFF',
        padding: 24,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E5E5E5',
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center'
    },

    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#263D30',
        marginBottom: 24
    },

    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        color: '#333333'
    },

    input: {
        borderWidth: 1,
        borderColor: '#DDDDDD',
        borderRadius: 10,
        padding: 14,
        fontSize: 16,
        marginBottom: 18,
        backgroundColor: '#FFFFFF',
        color: '#222222'
    },

    button: {
        backgroundColor: '#345C43',
        padding: 16,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 10
    },

    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold'
    },

    link: {
        color: '#345C43',
        textAlign: 'center',
        marginTop: 20,
        fontWeight: '600'
    },

    error: {
        color: '#B91C1C',
        marginBottom: 12
    },

    success: {
        color: '#15803D',
        marginBottom: 12
    },

    disabled: {
        opacity: 0.6
    }
});
