import React, { useState, useEffect } from 'react';
import { LogOut, Plus, Shirt, Loader2, Trash2 } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "stylespace2026.firebaseapp.com",
  projectId: "stylespace2026",
  storageBucket: "stylespace2026.firebasestorage.app",
  messagingSenderId: "300974129068",
  appId: "1:300974129068:web:18ffb40db03a4ac9ccc409"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export default function App() {
  const [user, setUser] = useState(null);
  const [clothes, setClothes] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    return onAuthStateChanged(auth, setUser);
  }, []);

  useEffect(() => {
    if (!user) return;
    const ref = doc(db, 'stylespace', user.uid);
    return onSnapshot(ref, (snap) => {
      if (snap.exists()) setClothes(snap.data().clothes || []);
    });
  }, [user]);

  const saveToCloud = async (newClothes) => {
    if (!user) return;
    setIsSyncing(true);
    try {
      await setDoc(doc(db, 'stylespace', user.uid), { clothes: newClothes }, { merge: true });
    } catch (e) { console.error(e); }
    finally { setIsSyncing(false); }
  };

  const addItem = () => {
    const next = [...clothes, { id: Date.now(), name: `Item ${clothes.length + 1}` }];
    setClothes(next);
    saveToCloud(next);
  };

  if (!user) return (
    <div className="min-h-screen flex items-center justify-center bg-stone-50">
      <button onClick={() => signInWithPopup(auth, new GoogleAuthProvider())} className="bg-white p-4 rounded-xl border shadow">Sign in with Google</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-50 p-8">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">StyleSpace {isSyncing && <Loader2 className="animate-spin inline ml-2" size={20}/>}</h1>
        <button onClick={() => signOut(auth)} className="p-2 bg-stone-200 rounded-full"><LogOut size={20} /></button>
      </header>
      <button onClick={addItem} className="bg-white p-4 rounded shadow border hover:bg-stone-100 flex items-center gap-2 mb-4">
        <Plus size={18} /> Add Item
      </button>
      <div className="grid grid-cols-2 gap-4">
        {clothes.map(item => (
          <div key={item.id} className="p-4 bg-white rounded shadow border flex items-center gap-2">
            <Shirt size={16} /> {item.name}
          </div>
        ))}
      </div>
    </div>
  );
}