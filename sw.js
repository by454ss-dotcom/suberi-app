// 電波が無くても開けるように、画面だけを iPhone に残す。
// 開くときは残してある画面をすぐ出し、裏で新しい画面を取っておく（新しい画面は、次に開いたときに出る）。
// 記録と写真はここでは扱わない（index.html が iPhone の中の置き場に入れる）。
"use strict";
const NOKOSHI = "suberi_gamen_v1";
const GAMEN = ["./", "manifest.webmanifest", "yama-180.png", "yama-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(NOKOSHI)
    .then((c) => c.addAll(GAMEN.map((g) => new Request(g, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => { e.waitUntil(self.clients.claim()); });

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== self.location.origin) return;
  const key = e.request.mode === "navigate" ? "./" : e.request.url;
  const atarashii = caches.open(NOKOSHI).then((c) => fetch(e.request.url, { cache: "no-store" })
    .then((r) => (r.ok ? c.put(key, r.clone()).then(() => r) : r)));
  e.waitUntil(atarashii.catch(() => {}));
  e.respondWith(caches.open(NOKOSHI).then((c) => c.match(key)).then((m) => m || atarashii));
});
