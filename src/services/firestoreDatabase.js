import {
    addDoc,
    collection,
    doc,
    getDoc,
    getDocs,
    limit,
    orderBy,
    query,
    serverTimestamp,
    setDoc,
    where,
} from 'firebase/firestore';
import { db } from '../firebaseConfig';

const usersCollection = collection(db, 'users');
const leaderboardCollection = collection(db, 'leaderboard');
const emailsCollection = collection(db, 'emails');
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin123';

function normalizeIdentifier(value) {
    return String(value || '').trim().toLowerCase();
}

function toDocKey(value) {
    return encodeURIComponent(normalizeIdentifier(value));
}

function sanitizeUserForClient(userData = {}) {
    return {
        userKey: userData.userKey || '',
        authUid: userData.authUid || '',
        authProvider: userData.authProvider || '',
        username: userData.username || 'Player',
        email: userData.email || '',
        isAdmin: Boolean(userData.isAdmin),
        highscore: userData.highscore || 0,
        gamesPlayed: userData.gamesPlayed || 0,
        bestStreak: userData.bestStreak || 0,
        totalTimeMinutes: userData.totalTimeMinutes || 0,
    };
}

function isEmail(value) {
    return normalizeIdentifier(value).includes('@');
}

export async function createUserAccount({ username, email, password }) {
    const cleanUsername = String(username || '').trim();
    const cleanEmail = normalizeIdentifier(email);
    const cleanPassword = String(password || '');

    if (!cleanUsername || !cleanEmail || !cleanPassword) {
        throw new Error('Please fill all required fields.');
    }

    const usernameKey = toDocKey(cleanUsername);
    const emailKey = toDocKey(cleanEmail);
    const userRef = doc(usersCollection, usernameKey);
    const emailRef = doc(emailsCollection, emailKey);

    const [userSnap, emailSnap] = await Promise.all([getDoc(userRef), getDoc(emailRef)]);

    if (userSnap.exists()) {
        throw new Error('Username already exists.');
    }
    if (emailSnap.exists()) {
        throw new Error('Email already registered.');
    }

    const userPayload = {
        userKey: usernameKey,
        username: cleanUsername,
        usernameLower: normalizeIdentifier(cleanUsername),
        email: cleanEmail,
        emailLower: cleanEmail,
        password: cleanPassword,
        authProvider: 'password',
        highscore: 0,
        gamesPlayed: 0,
        bestStreak: 0,
        totalTimeMinutes: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
    };

    await Promise.all([
        setDoc(userRef, userPayload),
        setDoc(emailRef, {
            emailLower: cleanEmail,
            username: cleanUsername,
            usernameKey,
            createdAt: serverTimestamp(),
        }),
    ]);

    return sanitizeUserForClient(userPayload);
}

export async function loginUser({ identifier, password }) {
    const cleanIdentifier = String(identifier || '').trim();
    const cleanPassword = String(password || '');
    const normalizedIdentifier = normalizeIdentifier(cleanIdentifier);

    if (!cleanIdentifier || !cleanPassword) {
        throw new Error('Please enter username/email and password.');
    }

    if (normalizedIdentifier === ADMIN_USERNAME && cleanPassword === ADMIN_PASSWORD) {
        return sanitizeUserForClient({
            userKey: 'local-admin',
            authProvider: 'password',
            username: ADMIN_USERNAME,
            email: '',
            isAdmin: true,
            highscore: 0,
            gamesPlayed: 0,
            bestStreak: 0,
            totalTimeMinutes: 0,
        });
    }

    let userRef;
    let userKey = '';

    if (isEmail(cleanIdentifier)) {
        const emailRef = doc(emailsCollection, toDocKey(cleanIdentifier));
        const emailSnap = await getDoc(emailRef);
        if (!emailSnap.exists()) {
            throw new Error('Account not found.');
        }
        const { usernameKey } = emailSnap.data();
        userRef = doc(usersCollection, usernameKey);
        userKey = usernameKey;
    } else {
        userKey = toDocKey(cleanIdentifier);
        userRef = doc(usersCollection, userKey);
    }

    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) {
        throw new Error('Account not found.');
    }

    const userData = userSnap.data();
    if (userData.password !== cleanPassword) {
        throw new Error('Invalid password.');
    }

    await setDoc(
        userRef,
        {
            updatedAt: serverTimestamp(),
            lastLoginAt: serverTimestamp(),
        },
        { merge: true }
    );

    return sanitizeUserForClient({ ...userData, userKey: userData.userKey || userKey || userRef.id });
}

export async function upsertGoogleUser(authUser) {
    const userKey = `google:${authUser.uid}`;
    const normalizedKey = toDocKey(userKey);
    const userRef = doc(usersCollection, normalizedKey);
    const userSnap = await getDoc(userRef);
    const existing = userSnap.exists() ? userSnap.data() : {};

    const email = (authUser.email || '').trim().toLowerCase();
    const fallbackName = email.includes('@') ? email.split('@')[0] : 'Player';
    const username = authUser.displayName || existing.username || fallbackName;

    const payload = {
        userKey: normalizedKey,
        authUid: authUser.uid,
        authProvider: 'google',
        username,
        email: email || existing.email || '',
        highscore: existing.highscore || 0,
        gamesPlayed: existing.gamesPlayed || 0,
        bestStreak: existing.bestStreak || 0,
        totalTimeMinutes: existing.totalTimeMinutes || 0,
        createdAt: existing.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
    };

    await setDoc(userRef, payload, { merge: true });
    return sanitizeUserForClient(payload);
}

export async function saveUserProfile(userKeyOrUsername, data = {}) {
    const key = toDocKey(userKeyOrUsername);
    const userRef = doc(usersCollection, key);
    const username = data.username || String(userKeyOrUsername || '').trim() || 'Player';
    await setDoc(
        userRef,
        {
            userKey: key,
            username,
            updatedAt: serverTimestamp(),
            ...data,
        },
        { merge: true }
    );
}

export async function getUserProfile(userKeyOrUsername) {
    const userRef = doc(usersCollection, toDocKey(userKeyOrUsername));
    const snap = await getDoc(userRef);
    return snap.exists() ? { id: snap.id, ...sanitizeUserForClient(snap.data()) } : null;
}

export async function updateUserStats(userKey, newStatsData) {
    if (!userKey || userKey === 'Player') return null;

    try {
        const localSaved = localStorage.getItem('user');
        const parsedUser = localSaved ? JSON.parse(localSaved) : {};

        // Fetch from Firestore or fallback to whatever was stored locally
        const currentUserProfile = await getUserProfile(userKey) || parsedUser || {};

        // Aggregate/update logic
        const updatedHighscore = Math.max(currentUserProfile.highscore || 0, newStatsData.score || 0);
        const updatedGamesPlayed = (currentUserProfile.gamesPlayed || 0) + (newStatsData.incrementGamesPlayed ? 1 : 0);
        const updatedBestStreak = Math.max(currentUserProfile.bestStreak || 0, newStatsData.bestStreak || 0);
        const updatedTimeMinutes = (currentUserProfile.totalTimeMinutes || 0) + (newStatsData.timePlayedMinutes || 0);

        const updatedData = {
            highscore: updatedHighscore,
            gamesPlayed: updatedGamesPlayed,
            bestStreak: updatedBestStreak,
            totalTimeMinutes: updatedTimeMinutes,
            email: currentUserProfile.email || 'admin@admin.com' // bypass for local-admin
        };

        // Save to firestore
        await saveUserProfile(userKey, updatedData);

        // Update local storage 
        if (localSaved) {
            localStorage.setItem('user', JSON.stringify({ ...parsedUser, ...updatedData }));
        }

        return updatedData;
    } catch (err) {
        console.error("Failed to update user stats:", err);
        return null;
    }
}

export async function addLeaderboardScore({ username, score, mode = 'classic' }) {
    await addDoc(leaderboardCollection, {
        username,
        score,
        mode,
        createdAt: serverTimestamp(),
    });
}

export async function getTopScores({ mode = 'classic', top = 10 } = {}) {
    const q = query(
        leaderboardCollection,
        where('mode', '==', mode),
        orderBy('score', 'desc'),
        limit(top)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
