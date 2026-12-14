
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyA3F80knjs2jvkhC_ArXZonTCf58_ycIqE",
    authDomain: "miseventos-994b9.firebaseapp.com",
    projectId: "miseventos-994b9",
    storageBucket: "miseventos-994b9.firebasestorage.app",
    messagingSenderId: "1070491940394",
    appId: "1:1070491940394:web:54dec71e14be588771f553"
};

// Inicializar Firebase evitando instancias duplicadas
const app = getApps().length === 0
    ? initializeApp(firebaseConfig)
    : getApp();

// Servicio de autenticación
export const auth = getAuth(app);

// Servicio de base de datos
export const db = getFirestore(app);

export default app;
