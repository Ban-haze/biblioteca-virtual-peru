import { initializeApp, FirebaseApp } from "firebase/app";
import {
    getFirestore,
    Firestore,
    collection,
    addDoc,
    deleteDoc,
    doc,
    setDoc,
    getDoc,
    query,
    orderBy,
    onSnapshot,
    serverTimestamp,
    Unsubscribe
} from "firebase/firestore";
import {
    getStorage,
    FirebaseStorage,
    ref,
    uploadBytes,
    getDownloadURL
} from "firebase/storage";
import {
    getAuth,
    Auth,
    GoogleAuthProvider,
    signInWithPopup,
    signInAnonymously,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    User
} from "firebase/auth";

// Configuración del proyecto Firebase: biblio-30d93
export const firebaseConfig = {
    apiKey: "AIzaSyDLd0_qfoH1QeKCqVO68Hi4GAMsHD6pr7Q",
    authDomain: "biblio-30d93.firebaseapp.com",
    projectId: "biblio-30d93",
    storageBucket: "biblio-30d93.firebasestorage.app",
    messagingSenderId: "41478503208",
    appId: "1:41478503208:web:3a0bd3b78d38a007832e1d",
    measurementId: "G-KMH1901EZF"
};

// Credenciales oficiales del Administrador
export const ADMIN_EMAIL = "admin@gmail.com";
export const ADMIN_PASS = "123456789";

// Inicialización de servicios
const app: FirebaseApp = initializeApp(firebaseConfig);
export const db: Firestore = getFirestore(app);
export const storage: FirebaseStorage = getStorage(app);
export const auth: Auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export const BOOKS_COLLECTION = "libros_peru";
export const PDF_STORAGE_FOLDER = "libros_pdf";
export const COVER_STORAGE_FOLDER = "portadas_libros";
export const USER_PROGRESS_COLLECTION = "usuarios_lecturas";

export interface AuthSession {
    uid: string;
    displayName: string;
    email: string | null;
    photoURL: string | null;
    isGuest: boolean;
    isAdmin: boolean;
}

export function checkIsAdminEmail(email: string | null | undefined): boolean {
    return (email || "").trim().toLowerCase() === ADMIN_EMAIL;
}

export async function loginAsAdmin(email: string, password: string): Promise<AuthSession> {
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail !== ADMIN_EMAIL || password !== ADMIN_PASS) {
        throw new Error("Credenciales de administrador incorrectas.");
    }

    try {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        return {
            uid: cred.user.uid,
            displayName: "Administrador",
            email: cred.user.email,
            photoURL: null,
            isGuest: false,
            isAdmin: true
        };
    } catch {
        try {
            const created = await createUserWithEmailAndPassword(auth, cleanEmail, password);
            return {
                uid: created.user.uid,
                displayName: "Administrador",
                email: created.user.email,
                photoURL: null,
                isGuest: false,
                isAdmin: true
            };
        } catch {
            return {
                uid: "admin-local-uid",
                displayName: "Administrador",
                email: ADMIN_EMAIL,
                photoURL: null,
                isGuest: false,
                isAdmin: true
            };
        }
    }
}

export async function loginWithGoogle(): Promise<AuthSession> {
    const result = await signInWithPopup(auth, googleProvider);
    const u = result.user;
    const isAdmin = checkIsAdminEmail(u.email);
    return {
        uid: u.uid,
        displayName: isAdmin ? "Administrador" : u.displayName || "Lector Google",
        email: u.email,
        photoURL: u.photoURL,
        isGuest: false,
        isAdmin
    };
}

export async function loginAsGuest(): Promise<AuthSession> {
    try {
        const result = await signInAnonymously(auth);
        return {
            uid: result.user.uid,
            displayName: "Lector Invitado",
            email: null,
            photoURL: null,
            isGuest: true,
            isAdmin: false
        };
    } catch {
        return {
            uid: "guest-" + Date.now(),
            displayName: "Lector Invitado",
            email: null,
            photoURL: null,
            isGuest: true,
            isAdmin: false
        };
    }
}

export async function logoutSession(): Promise<void> {
    try {
        await signOut(auth);
    } catch {
        // Ignorar si era sesión local
    }
}

export function subscribeToAuthChanges(
    callback: (user: User | null) => void
): Unsubscribe {
    return onAuthStateChanged(auth, callback);
}

export async function fetchUserReadBooks(uid: string): Promise<string[]> {
    try {
        const userDocRef = doc(db, USER_PROGRESS_COLLECTION, uid);
        const snap = await getDoc(userDocRef);
        if (snap.exists() && Array.isArray(snap.data().readBookIds)) {
            return snap.data().readBookIds as string[];
        }
    } catch (err) {
        console.warn("No se pudo leer historial desde Firestore:", err);
    }
    return [];
}

export async function saveUserReadBooks(uid: string, readBookIds: string[]): Promise<void> {
    const userDocRef = doc(db, USER_PROGRESS_COLLECTION, uid);
    await setDoc(
        userDocRef,
        {
            readBookIds,
            updatedAt: serverTimestamp()
        },
        { merge: true }
    );
}

export interface BookMetadata {
    id?: string;
    title: string;
    author: string;
    category: string;
    year: number;
    rating?: string;
    views: number;
    cultureMotif?: string;
    coverUrl?: string;
    pdfUrl?: string;
    webReadUrl?: string;
    description: string;
    readingExcerpt?: string;
    isCloud?: boolean;
}

export function subscribeToCloudBooks(
    onUpdate: (books: BookMetadata[]) => void,
    onError: (error: Error) => void
): Unsubscribe {
    const q = query(collection(db, BOOKS_COLLECTION), orderBy("createdAt", "desc"));
    return onSnapshot(
        q,
        (snapshot) => {
            const list: BookMetadata[] = [];
            snapshot.forEach((docSnap) => {
                list.push({
                    id: docSnap.id,
                    isCloud: true,
                    ...(docSnap.data() as Omit<BookMetadata, "id" | "isCloud">)
                });
            });
            onUpdate(list);
        },
        (error) => onError(error)
    );
}

/**
 * Sube opcionalmente un PDF y/o una foto de portada desde el dispositivo a Firebase Storage,
 * o usa enlaces web directos, y guarda la ficha en Cloud Firestore.
 */
export async function publishBookToFirebase(params: {
    pdfFile?: File | null;
    externalBookUrl?: string;
    coverImageFile?: File | null;
    externalCoverUrl?: string;
    metadata: Omit<BookMetadata, "id" | "pdfUrl" | "webReadUrl" | "coverUrl" | "isCloud">;
}): Promise<BookMetadata> {
    const { pdfFile, externalBookUrl, coverImageFile, externalCoverUrl, metadata } = params;

    let finalPdfUrl = "";
    let finalWebUrl = (externalBookUrl || "").trim();
    let finalCoverUrl = (externalCoverUrl || "").trim();

    // 1. Subir archivo PDF si el administrador eligió un archivo local
    if (pdfFile) {
        const safePdfName = pdfFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const pdfRef = ref(storage, `${PDF_STORAGE_FOLDER}/${Date.now()}_${safePdfName}`);
        const pdfSnap = await uploadBytes(pdfRef, pdfFile);
        finalPdfUrl = await getDownloadURL(pdfSnap.ref);
    } else if (finalWebUrl.toLowerCase().endsWith(".pdf")) {
        finalPdfUrl = finalWebUrl;
    }

    // 2. Subir foto de portada si el administrador eligió una imagen de su dispositivo
    if (coverImageFile) {
        const safeImgName = coverImageFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const imgRef = ref(storage, `${COVER_STORAGE_FOLDER}/${Date.now()}_${safeImgName}`);
        const imgSnap = await uploadBytes(imgRef, coverImageFile);
        finalCoverUrl = await getDownloadURL(imgSnap.ref);
    }

    // 3. Guardar registro en Cloud Firestore
    const docPayload = {
        ...metadata,
        pdfUrl: finalPdfUrl,
        webReadUrl: finalWebUrl || finalPdfUrl,
        coverUrl: finalCoverUrl,
        isCloud: true,
        createdAt: serverTimestamp()
    };

    const docRef = await addDoc(collection(db, BOOKS_COLLECTION), docPayload);
    return {
        id: docRef.id,
        ...docPayload
    };
}

export async function deleteCloudBookById(bookId: string): Promise<void> {
    await deleteDoc(doc(db, BOOKS_COLLECTION, bookId));
}