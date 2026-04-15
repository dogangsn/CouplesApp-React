import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, getDoc, collection, query, where, getDocs, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebaseConfig';

const generatePairCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
};

export const loginAndGetCode = async (profileData = {}) => {
    try {
        const userCredential = await signInAnonymously(auth);
        const user = userCredential.user;
        
        const userRef = doc(db, 'Users', user.uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
            await updateDoc(userRef, { profile: profileData });
            const updatedSnap = await getDoc(userRef);
            return updatedSnap.data();
        } else {
            const newCode = generatePairCode();
            const newUser = {
                uid: user.uid,
                pairCode: newCode,
                coupleId: null,
                profile: profileData,
                createdAt: new Date().toISOString()
            };
            await setDoc(userRef, newUser);
            return newUser;
        }
    } catch (error) {
        console.error("Auth Error:", error);
        throw error;
    }
};

export const autoPairForTest = async (myUid) => {
    try {
        const fakePartnerUid = "bot_" + Math.random().toString(36).substring(2, 10);
        const coupleId = `${myUid}_${fakePartnerUid}`;
        const coupleRef = doc(db, 'Couples', coupleId);
        
        await setDoc(coupleRef, {
            user1: myUid,
            user2: fakePartnerUid,
            isTestCouple: true,
            createdAt: new Date().toISOString()
        });

        await updateDoc(doc(db, 'Users', myUid), { coupleId: coupleId });
        return coupleId;
    } catch (error) {
        console.error("Test Pairing Error:", error);
        throw error;
    }
};

export const pairWithPartner = async (myUid, partnerCode) => {
    try {
        const usersRef = collection(db, 'Users');
        const q = query(usersRef, where('pairCode', '==', partnerCode.trim().toUpperCase()));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) { throw new Error("Bu koda sahip bir kullanıcı bulunamadı!"); }

        const partnerDoc = querySnapshot.docs[0];
        const partnerData = partnerDoc.data();

        if (partnerData.uid === myUid) { throw new Error("Kendi kodunuzla eşleşemezsiniz!"); }
        if (partnerData.coupleId) { throw new Error("Bu kullanıcı zaten biriyle eşleşmiş!"); }

        const coupleId = `${myUid}_${partnerData.uid}`;
        const coupleRef = doc(db, 'Couples', coupleId);
        
        await setDoc(coupleRef, { user1: myUid, user2: partnerData.uid, createdAt: new Date().toISOString() });
        await updateDoc(doc(db, 'Users', myUid), { coupleId: coupleId });
        await updateDoc(doc(db, 'Users', partnerData.uid), { coupleId: coupleId });

        return coupleId;
    } catch (error) {
        console.error("Pairing Error:", error);
        throw error;
    }
};

const waitForAuth = () => {
    return new Promise((resolve) => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            unsubscribe();
            resolve(user);
        });
    });
};

export const getCurrentUserAndPartner = async () => {
    try {
        let user = auth.currentUser;
        if (!user) {
           user = await waitForAuth();
           if (!user) return null; // Hala null ise giriş yapılmamıştır
        }
        
        const myUid = user.uid;
        const userSnap = await getDoc(doc(db, 'Users', myUid));
        
        if (!userSnap.exists()) return null;
        
        const userData = userSnap.data();
        if (!userData.coupleId) return { myUid, partnerUid: null, myProfile: userData.profile };

        const coupleSnap = await getDoc(doc(db, 'Couples', userData.coupleId));
        if (!coupleSnap.exists()) return { myUid, partnerUid: null, myProfile: userData.profile };
        
        const coupleData = coupleSnap.data();
        const partnerUid = coupleData.user1 === myUid ? coupleData.user2 : coupleData.user1;
        
        return { myUid, partnerUid, myProfile: userData.profile };
    } catch (error) {
        console.error("Error getting user and partner details:", error);
        return null;
    }
};
