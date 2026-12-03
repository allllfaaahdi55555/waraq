const storeName = 'collections';
let opening: Promise<IDBDatabase> | undefined;
function database() {
  return opening ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('waraq-library', 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onerror = request.onblocked = () => reject(new Error('Library database unavailable'));
    request.onsuccess = () => resolve(request.result);
  });
}
export async function readCollection(key: string, legacy: () => string | null = () => null) {
  const db = await database();
  return new Promise<string | null>((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const request = store.get(key);
    let raw: string | null = null;
    tx.onabort = () => reject(tx.error);
    tx.oncomplete = () => resolve(raw);
    request.onsuccess = () => {
      if (request.result !== undefined) { raw = request.result; return; }
      try { raw = legacy(); } catch { /* No legacy data is accessible. */ }
      store.put(raw, key);
    };
  });
}
export async function replaceCollection(key: string, previous: string | null, raw: string | null) {
  const db = await database();
  return new Promise<boolean>((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const current = store.get(key);
    let written = false;
    tx.onabort = () => reject(tx.error);
    tx.oncomplete = () => resolve(written);
    current.onsuccess = () => {
      if (current.result !== previous) return;
      store.put(raw, key);
      written = true;
    };
  });
}