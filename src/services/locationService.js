import { doc, updateDoc, onSnapshot } from 'firebase/firestore';
import { db } from './firebaseConfig';

/**
 * Updates the current user's location and battery level in Firestore.
 */
export const updateMyLocation = async (uid, latitude, longitude, batteryLevel) => {
    if (!uid) return;
    try {
        const userRef = doc(db, 'Users', uid);
        await updateDoc(userRef, {
            location: {
                latitude,
                longitude,
                batteryLevel: Math.round(batteryLevel * 100), // convert 0.85 to 85
                updatedAt: new Date().toISOString()
            }
        });
        console.log("Location successfully updated in Firestore.");
    } catch (error) {
        console.error("Error updating location:", error);
    }
};

/**
 * Subscribes to the partner's location document.
 * Calls the callback with the new location data whenever it changes.
 * Returns the unsubscribe function to clean up the listener.
 */
export const subscribeToPartnerLocation = (partnerUid, callback) => {
    if (!partnerUid) return () => {};

    const userRef = doc(db, 'Users', partnerUid);
    
    const unsubscribe = onSnapshot(userRef, (docSnap) => {
        if (docSnap.exists()) {
            const data = docSnap.data();
            callback(data.location || null, data.profile || null);
        } else {
            callback(null, null);
        }
    }, (error) => {
        console.error("Error listening to partner's location:", error);
    });

    return unsubscribe;
};
