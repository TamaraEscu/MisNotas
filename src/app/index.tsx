
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    View
} from 'react-native';

import type { User } from 'firebase/auth';

import AuthScreen from '@/features/auth/auth-screen';
import EventScreen from '@/features/events/event-screen';

import {
    subscribeToAuthChanges
} from '@/features/auth/auth-service';

export default function Index() {

    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        const unsubscribe = subscribeToAuthChanges(
            (currentUser) => {
                setUser(currentUser);
                setLoading(false);
            }
        );

        return unsubscribe;

    }, []);

    if (loading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator
                    size="large"
                    color="#345C43"
                />
                <Text style={styles.text}>
                    Cargando MisEventos...
                </Text>
            </View>
        );
    }

    if (!user) {
        return <AuthScreen />;
    }

    return <EventScreen key={user.uid} userId={user.uid} />;
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8F7F2'
    },

    text: {
        marginTop: 16,
        fontSize: 16,
        color: '#345C43'
    }
});
