import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

let db: FirebaseFirestore.Firestore;

if (getApps().length === 0) {
  try {
    const rawServiceAccount = process.env.FIREBASE_ADMIN_SERVICE_ACCOUNT;

    if (!rawServiceAccount) {
      throw new Error("Missing FIREBASE_ADMIN_SERVICE_ACCOUNT environment variable.");
    }

    const serviceAccount = JSON.parse(rawServiceAccount);

    if (serviceAccount.private_key) {
      serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, "\n");
    }

    // Initialize the application using the native app helper functions
    initializeApp({
      credential: cert(serviceAccount),
    });

    console.log("▲ Firebase Admin initialized successfully using modular imports");
  } catch (error) {
    console.error("Firebase Admin initialization error:", error);
  }
}

// Get the firestore instance modularly
db = getFirestore();

export { db };