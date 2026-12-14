
import {
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signOut,
    type User
} from 'firebase/auth';

import { auth } from '../../config/firebase';

// Registrar un nuevo usuario
export async function registerUser(
    email: string,
    password: string
) {
    const credential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
    );

    return credential.user;
}

// Iniciar sesión
export async function loginUser(
    email: string,
    password: string
) {
    const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
    );

    return credential.user;
}

// Cerrar sesión
export async function logoutUser() {
    await signOut(auth);
}

// Recuperar contraseña
export async function resetPassword(email: string) {
    await sendPasswordResetEmail(auth, email.trim());
}

// Obtener el usuario autenticado
export function getCurrentUser() {
    return auth.currentUser;
}

// Detectar cambios en el estado de autenticación
export function subscribeToAuthChanges(
    callback: (user: User | null) => void
) {
    return onAuthStateChanged(auth, callback);
}
