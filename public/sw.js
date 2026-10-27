// Service worker do MyDemos: só recebe arquivos do "Compartilhar" do Android.
// Não faz cache offline; qualquer outra requisição segue direto para a rede.
const DB_NAME = "demos-share";
const STORE = "files";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "POST" || url.pathname !== "/share-target") return;
  event.respondWith(receiveShare(event.request));
});

async function receiveShare(request) {
  const form = await request.formData();
  const files = form.getAll("audio").filter((item) => item instanceof File);
  await saveFiles(files);
  // A página /enviar lê os arquivos do IndexedDB e faz o upload direto ao armazenamento.
  return Response.redirect(new URL("/enviar", self.location.origin).href, 303);
}

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { autoIncrement: true });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveFiles(files) {
  const db = await openDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    store.clear();
    for (const file of files) store.add(file);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}
