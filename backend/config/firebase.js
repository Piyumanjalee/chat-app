import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Firebase Admin
let db = null;

export const initializeFirebase = () => {
  try {
    // Check if Firebase credentials are provided
    if (!process.env.FIREBASE_PROJECT_ID) {
      console.log('⚠️  Firebase not configured - using in-memory storage');
      return null;
    }

    // Initialize with service account (you'll add this)
    const serviceAccount = {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    };

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: process.env.FIREBASE_PROJECT_ID,
    });

    db = admin.firestore();
    console.log('✅ Connected to Firebase Firestore');
    return db;
  } catch (error) {
    console.error('❌ Firebase initialization error:', error.message);
    console.log('⚠️  Server will run without database - using in-memory storage only');
    return null;
  }
};

export const getFirestore = () => db;

export const isFirebaseConnected = () => db !== null;
