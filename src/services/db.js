import { initializeApp, getApps } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  doc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy 
} from "firebase/firestore";

let firebaseApp = null;
let firestoreDb = null;
let isConnected = false;

// Attempt to initialize Firebase
export function initializeFirebase(config) {
  if (!config || !config.apiKey || !config.projectId) {
    isConnected = false;
    firestoreDb = null;
    firebaseApp = null;
    return false;
  }

  try {
    // If apps exist, re-use or re-initialize
    const apps = getApps();
    if (apps.length > 0) {
      // Clean up previous app if it exists (standard Firebase Web SDK allows multiple apps, but it's simpler to just initialize a secondary one or re-run)
      firebaseApp = apps[0];
    } else {
      firebaseApp = initializeApp(config);
    }
    firestoreDb = getFirestore(firebaseApp);
    isConnected = true;
    console.log("Firebase Firestore initialized successfully.");
    return true;
  } catch (error) {
    console.error("Failed to initialize Firebase:", error);
    isConnected = false;
    firestoreDb = null;
    firebaseApp = null;
    return false;
  }
}

// Initial bootstrap from localStorage config
const savedConfig = localStorage.getItem("firebase_config");
if (savedConfig) {
  try {
    const parsed = JSON.parse(savedConfig);
    initializeFirebase(parsed);
  } catch (e) {
    console.warn("Could not parse saved Firebase config from localStorage", e);
  }
}

export function isFirebaseActive() {
  return isConnected;
}

// Mock Database API (LocalStorage)
const MOCK_STORAGE_KEY = "food_job_cards_mock_data";

function getMockCards() {
  const data = localStorage.getItem(MOCK_STORAGE_KEY);
  if (!data) {
    // Inject seed data if empty
    const seed = [
      {
        id: "mock-1",
        date: "2026-06-08",
        shift: "Day",
        operatorName: "Jane Doe",
        productName: "Premium Sourdough Loaf",
        batchId: "SDR-20260608-01",
        batchSize: 100,
        expectedYield: 95,
        actualYield: 94,
        yieldEfficiency: 98.9,
        ingredients: [
          { name: "Organic Wheat Flour", supplier: "Grain Masters", quantity: 60, unit: "kg", costPerUnit: 1.5, totalCost: 90 },
          { name: "Water", supplier: "Municipal Supply", quantity: 40, unit: "liters", costPerUnit: 0.01, totalCost: 0.4 },
          { name: "Sourdough Starter", supplier: "In-house", quantity: 12, unit: "kg", costPerUnit: 2.0, totalCost: 24 },
          { name: "Sea Salt", supplier: "Saline Co.", quantity: 1.2, unit: "kg", costPerUnit: 3.5, totalCost: 4.2 }
        ],
        steps: [
          { stepNum: 1, processName: "Flour & starter weighing", duration: "15 mins", notes: "All quantities verified." },
          { stepNum: 2, processName: "Autolyse", duration: "45 mins", notes: "Temperature at 24C." },
          { stepNum: 3, processName: "Mixing & salt addition", duration: "15 mins", notes: "Good gluten development." },
          { stepNum: 4, processName: "Bulk fermentation", duration: "4 hours", notes: "Folded 3 times." },
          { stepNum: 5, processName: "Shaping", duration: "30 mins", notes: "Clean shapes." },
          { stepNum: 6, processName: "Cold retard/proofing", duration: "16 hours", notes: "Placed in cold room at 4C." },
          { stepNum: 7, processName: "Baking", duration: "45 mins", notes: "Deck ovens at 240C." },
          { stepNum: 8, processName: "Cooling & packing", duration: "1 hour", notes: "Crust checked, optimal." }
        ],
        qc: {
          quality: "Good",
          hygieneIssues: false,
          comments: "Excellent rise and open crumb. Acid profile is well-balanced."
        },
        signOff: {
          preparedBy: { name: "Jane Doe", date: "2026-06-08" },
          verifiedBy: { name: "John Smith", date: "2026-06-08" },
          approvedBy: { name: "Chef Marcus", date: "2026-06-08" }
        },
        createdAt: Date.now() - 86400000,
        updatedAt: Date.now() - 86400000
      }
    ];
    localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
  return JSON.parse(data);
}

function saveMockCards(cards) {
  localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(cards));
}

// Unified API exposing standard CRUD operations
export async function getJobCards() {
  if (isConnected && firestoreDb) {
    try {
      const q = query(collection(firestoreDb, "job_cards"), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const cards = [];
      querySnapshot.forEach((doc) => {
        cards.push({ id: doc.id, ...doc.data() });
      });
      return cards;
    } catch (error) {
      console.error("Firestore error in getJobCards, falling back to localStorage:", error);
      // Fallback
    }
  }

  // LocalStorage Fallback (with simulated network delay)
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(getMockCards().sort((a, b) => b.createdAt - a.createdAt));
    }, 150);
  });
}

export async function saveJobCard(cardData) {
  const card = { ...cardData };
  const now = Date.now();
  
  if (card.id) {
    card.updatedAt = now;
  } else {
    card.createdAt = now;
    card.updatedAt = now;
  }

  if (isConnected && firestoreDb) {
    try {
      const colRef = collection(firestoreDb, "job_cards");
      if (card.id) {
        // Update
        const { id, ...dataToSave } = card;
        const docRef = doc(firestoreDb, "job_cards", id);
        await updateDoc(docRef, dataToSave);
        return card;
      } else {
        // Create
        const docRef = await addDoc(colRef, card);
        card.id = docRef.id;
        return card;
      }
    } catch (error) {
      console.error("Firestore error in saveJobCard, falling back to localStorage:", error);
      // Fallback
    }
  }

  // LocalStorage Fallback
  return new Promise((resolve) => {
    setTimeout(() => {
      const cards = getMockCards();
      if (card.id) {
        const idx = cards.findIndex(c => c.id === card.id);
        if (idx !== -1) {
          cards[idx] = card;
        }
      } else {
        card.id = "mock-" + Math.random().toString(36).substr(2, 9);
        cards.push(card);
      }
      saveMockCards(cards);
      resolve(card);
    }, 200);
  });
}

export async function deleteJobCard(id) {
  if (isConnected && firestoreDb) {
    try {
      const docRef = doc(firestoreDb, "job_cards", id);
      await deleteDoc(docRef);
      return true;
    } catch (error) {
      console.error("Firestore error in deleteJobCard, falling back to localStorage:", error);
      // Fallback
    }
  }

  // LocalStorage Fallback
  return new Promise((resolve) => {
    setTimeout(() => {
      const cards = getMockCards();
      const filtered = cards.filter(c => c.id !== id);
      saveMockCards(filtered);
      resolve(true);
    }, 150);
  });
}
