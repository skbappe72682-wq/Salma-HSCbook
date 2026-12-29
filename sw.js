const CACHE_NAME = "salma-hsc-v5";
const CORE_ASSETS = [
    "./",
    "./index.html",
    "./manifest.json",
    "./salma.jpg"
];

// ইনস্টল হলে মূল অ্যাপ ফাইল ক্যাশ করবে
self.addEventListener("install", (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
    );
    self.skipWaiting();
});

// পুরোনো ক্যাশ পরিষ্কার করবে
self.addEventListener("activate", (e) => {
    e.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
        )
    );
    self.clients.claim();
});

// প্রতিটি রিকোয়েস্ট: আগে ক্যাশ থেকে দেখবে, না পেলে নেটওয়ার্ক থেকে এনে ক্যাশে সেভ করবে
self.addEventListener("fetch", (e) => {
    if (e.request.method !== "GET") return;

    e.respondWith(
        caches.match(e.request).then((cachedResponse) => {
            if (cachedResponse) {
                return cachedResponse;
            }
            return fetch(e.request).then((networkResponse) => {
                // ছবি বা পেজ সফলভাবে এলে ক্যাশে জমা করবে
                if (networkResponse && networkResponse.status === 200) {
                    const responseClone = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(e.request, responseClone);
                    });
                }
                return networkResponse;
            }).catch(() => {
                // ইন্টারনেট না থাকলে ও ক্যাশে না থাকলে
                if (e.request.destination === "document") {
                    return caches.match("./index.html");
                }
            });
        })
    );
});
