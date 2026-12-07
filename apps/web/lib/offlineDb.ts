type QueuedToggle = { id: string; checked: boolean; queuedAt: number };
const DB = 'smart-grocery-offline', STORE = 'snapshots', QUEUE = 'toggles';
function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => { const db = req.result; if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE); if (!db.objectStoreNames.contains(QUEUE)) db.createObjectStore(QUEUE, { keyPath: 'id' }); };
    req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error);
  });
}
export async function cacheSnapshot(key: string, value: unknown) { const db = await openDb(); return new Promise<void>((resolve,reject) => { const tx=db.transaction(STORE,'readwrite'); tx.objectStore(STORE).put(value,key); tx.oncomplete=()=>resolve(); tx.onerror=()=>reject(tx.error); }); }
export async function readSnapshot<T>(key: string): Promise<T | null> { const db=await openDb(); return new Promise((resolve,reject)=>{ const req=db.transaction(STORE).objectStore(STORE).get(key); req.onsuccess=()=>resolve(req.result ?? null); req.onerror=()=>reject(req.error); }); }
export async function queueToggle(value: QueuedToggle) { const db=await openDb(); return new Promise<void>((resolve,reject)=>{ const tx=db.transaction(QUEUE,'readwrite'); tx.objectStore(QUEUE).put(value); tx.oncomplete=()=>resolve(); tx.onerror=()=>reject(tx.error); }); }
export async function pendingToggles(): Promise<QueuedToggle[]> { const db=await openDb(); return new Promise((resolve,reject)=>{ const req=db.transaction(QUEUE).objectStore(QUEUE).getAll(); req.onsuccess=()=>resolve(req.result); req.onerror=()=>reject(req.error); }); }
export async function removeToggle(id: string) { const db=await openDb(); return new Promise<void>((resolve,reject)=>{ const tx=db.transaction(QUEUE,'readwrite'); tx.objectStore(QUEUE).delete(id); tx.oncomplete=()=>resolve(); tx.onerror=()=>reject(tx.error); }); }
