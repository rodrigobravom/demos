// Arquivos recebidos pelo "Compartilhar" do Android, guardados pelo service worker (public/sw.js).
const DB_NAME = "demos-share";
const STORE = "files";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { autoIncrement: true });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const req = action(db.transaction(STORE, mode).objectStore(STORE));
        req.onsuccess = () => {
          resolve(req.result);
          db.close();
        };
        req.onerror = () => reject(req.error);
      }),
  );
}

export function readSharedFiles(): Promise<File[]> {
  return run("readonly", (store) => store.getAll() as IDBRequest<File[]>);
}

export function clearSharedFiles(): Promise<undefined> {
  return run("readwrite", (store) => store.clear());
}

// Guarda de novo só os arquivos que ainda não foram enviados.
export function replaceSharedFiles(files: File[]): Promise<void> {
  return openDb().then(
    (db) =>
      new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE, "readwrite");
        const store = tx.objectStore(STORE);
        store.clear();
        for (const file of files) store.add(file);
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => reject(tx.error);
      }),
  );
}
