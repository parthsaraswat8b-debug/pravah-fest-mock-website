/* ==========================================================================
   PRAVAH — Data Layer
   A small abstraction so the rest of the app never cares whether data is
   stored in Firebase Firestore or in localStorage. Swap the backend by
   flipping window.FIREBASE_ENABLED in firebase-config.js.
   ========================================================================== */

const PravahDB = (() => {
  const LOCAL_KEY = "pravah_registrations";
  const LOCAL_CONTACT_KEY = "pravah_contact_messages";

  function uid() {
    return "reg_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
  }

  function readLocal(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "[]");
    } catch (e) {
      console.error("PravahDB: failed to parse local storage", e);
      return [];
    }
  }

  function writeLocal(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  function isFirebaseReady() {
    return window.FIREBASE_ENABLED && window.__firestoreDb;
  }

  /* ---------------- Registrations ---------------- */

  async function addRegistration(record) {
    record.id = uid();
    record.createdAt = new Date().toISOString();

    if (isFirebaseReady()) {
      const { collection, addDoc } = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");
      const docRef = await addDoc(collection(window.__firestoreDb, "registrations"), record);
      record.id = docRef.id;
      return record;
    }

    const all = readLocal(LOCAL_KEY);
    all.push(record);
    writeLocal(LOCAL_KEY, all);
    return record;
  }

  async function getRegistrations() {
    if (isFirebaseReady()) {
      const { collection, getDocs } = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");
      const snap = await getDocs(collection(window.__firestoreDb, "registrations"));
      return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    }
    return readLocal(LOCAL_KEY);
  }

  async function updateRegistration(id, updates) {
    if (isFirebaseReady()) {
      const { doc, updateDoc } = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");
      await updateDoc(doc(window.__firestoreDb, "registrations", id), updates);
      return true;
    }
    const all = readLocal(LOCAL_KEY);
    const idx = all.findIndex(r => r.id === id);
    if (idx === -1) return false;
    all[idx] = { ...all[idx], ...updates };
    writeLocal(LOCAL_KEY, all);
    return true;
  }

  async function deleteRegistration(id) {
    if (isFirebaseReady()) {
      const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");
      await deleteDoc(doc(window.__firestoreDb, "registrations", id));
      return true;
    }
    const all = readLocal(LOCAL_KEY).filter(r => r.id !== id);
    writeLocal(LOCAL_KEY, all);
    return true;
  }

  async function checkDuplicate({ email, rollNumber, event }) {
    const all = await getRegistrations();
    return all.some(r =>
      r.event === event &&
      (r.email?.toLowerCase() === email.toLowerCase() || r.rollNumber?.toLowerCase() === rollNumber.toLowerCase())
    );
  }

  /* ---------------- Contact messages ---------------- */

  async function addContactMessage(record) {
    record.id = uid();
    record.createdAt = new Date().toISOString();
    const all = readLocal(LOCAL_CONTACT_KEY);
    all.push(record);
    writeLocal(LOCAL_CONTACT_KEY, all);
    return record;
  }

  return {
    addRegistration,
    getRegistrations,
    updateRegistration,
    deleteRegistration,
    checkDuplicate,
    addContactMessage
  };
})();
