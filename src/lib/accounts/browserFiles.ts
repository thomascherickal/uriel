const DB_NAME = 'uriel-users';
const STORE = 'files';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => { req.result.createObjectStore(STORE); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = action(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req.result as T);
    tx.onerror = () => reject(tx.error);
  });
}

export const readIndexedDbText = async (key: string) => (await run<string | undefined>('readonly', (s) => s.get(key))) ?? null;
export const writeIndexedDbText = async (key: string, text: string) => { await run('readwrite', (s) => s.put(text, key)); };
export const listIndexedDbKeys = async () => (await run<IDBValidKey[]>('readonly', (s) => s.getAllKeys())).map(String);
