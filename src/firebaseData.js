import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  onSnapshot, 
  serverTimestamp,
  query,
  orderBy,
  updateDoc,
  doc
} from "firebase/firestore";

// Your actual Firebase configuration
export const firebaseConfig = {
  apiKey: "AIzaSyAMStyj6LwCuLVQyUCu8meiSSMHL0V21HU",
  authDomain: "emergency-db85b.firebaseapp.com",
  projectId: "emergency-db85b",
  storageBucket: "emergency-db85b.firebasestorage.app",
  messagingSenderId: "434904043324",
  appId: "1:434904043324:web:c86f9064acb9e147441839",
  measurementId: "G-W6STV46BPT"
};

const isFirebaseConfigured = firebaseConfig.apiKey !== "YOUR_API_KEY";

let db = null;
if (isFirebaseConfigured) {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
}

// Local Storage Fallback implementation
const STORAGE_KEY = 'emergency_alerts_mock_db';

function getLocalAlerts() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

function saveLocalAlerts(alerts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(alerts));
  // Dispatch custom event for same-tab updates
  window.dispatchEvent(new Event('local_db_update'));
}

export async function submitAlert(alertData) {
  if (isFirebaseConfigured) {
    try {
      const docRef = await addDoc(collection(db, "alerts"), {
        ...alertData,
        status: 'pending',
        timestamp: serverTimestamp()
      });
      return { success: true, id: docRef.id };
    } catch (error) {
      console.error("Error adding document: ", error);
      return { success: false, error };
    }
  } else {
    // Local DB Mock
    const alerts = getLocalAlerts();
    const newAlert = {
      ...alertData,
      id: 'mock_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      status: 'pending',
      timestamp: {
        seconds: Math.floor(Date.now() / 1000),
        toDate: () => new Date()
      }
    };
    alerts.push(newAlert);
    saveLocalAlerts(alerts);
    return { success: true, id: newAlert.id };
  }
}

export function listenToAlerts(callback) {
  if (isFirebaseConfigured) {
    const q = query(collection(db, "alerts"), orderBy("timestamp", "desc"));
    return onSnapshot(q, (querySnapshot) => {
      const alerts = [];
      querySnapshot.forEach((doc) => {
        alerts.push({ id: doc.id, ...doc.data() });
      });
      callback(alerts);
    }, (error) => {
      console.error("Error listening to alerts", error);
      callback([]);
    });
  } else {
    // Local DB Mock Listener
    const emitUpdate = () => {
      const alerts = getLocalAlerts();
      // Sort desc
      alerts.sort((a, b) => b.timestamp.seconds - a.timestamp.seconds);
      
      // Re-hydrate the toDate function for mock timestamps
      const hydratedAlerts = alerts.map(a => ({
        ...a,
        timestamp: {
          ...a.timestamp,
          toDate: () => new Date(a.timestamp.seconds * 1000)
        }
      }));
      callback(hydratedAlerts);
    };

    // Initial emit
    emitUpdate();

    // Listen to changes from other tabs
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) {
        emitUpdate();
      }
    });

    // Listen to changes from same tab
    window.addEventListener('local_db_update', emitUpdate);

    return () => {
      window.removeEventListener('storage', emitUpdate);
      window.removeEventListener('local_db_update', emitUpdate);
    };
  }
}

export async function updateAlertStatus(alertId, newStatus) {
  if (isFirebaseConfigured) {
    try {
      const alertRef = doc(db, "alerts", alertId);
      await updateDoc(alertRef, {
        status: newStatus
      });
      return true;
    } catch (error) {
      console.error("Error updating document: ", error);
      return false;
    }
  } else {
    // Local DB Mock Update
    const alerts = getLocalAlerts();
    const index = alerts.findIndex(a => a.id === alertId);
    if (index !== -1) {
      alerts[index].status = newStatus;
      saveLocalAlerts(alerts);
      return true;
    }
    return false;
  }
}
