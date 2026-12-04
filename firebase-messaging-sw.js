importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js","https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");
// 🔑 نفس إعدادات Firebase (الـ service worker مبيقدرش يقرا firebase-config.js)
firebase.initializeApp({apiKey:"AIzaSyC_UpNMbtRbf4aYUMJYL_TkyFx4cbsWDC8",authDomain:"gaylak-e0a8a.firebaseapp.com",projectId:"gaylak-e0a8a",storageBucket:"gaylak-e0a8a.firebasestorage.app",messagingSenderId:"694534491619",appId:"1:694534491619:web:f9d90fa1f2e9116c07a4d6"});
const messaging=firebase.messaging();

self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));

// الإشعارات اللي فيها notification payload (اللي بيبعتها /api/notify) بيعرضها FCM تلقائي في الخلفية وبيفتح fcmOptions.link عند الضغط.
// لو وصلت رسالة data فقط، بنعرضها إحنا:
messaging.onBackgroundMessage(p=>{
  if(p.notification)return;
  const d=p.data||{};
  self.registration.showNotification(d.title||"جايلك ☕",{body:d.body||"",icon:"/icon-192.png",badge:"/icon-192.png",dir:"rtl",lang:"ar",tag:(d.event||"n")+":"+(d.orderId||""),data:{own:true,link:d.link||"/"}});
});

// نتعامل بس مع الإشعارات اللي عرضناها إحنا (own) عشان ماينفتحش التبويب مرتين
self.addEventListener("notificationclick",e=>{
  if(!e.notification.data?.own)return;
  e.notification.close();
  const url=new URL(e.notification.data.link||"/",self.location.origin).href;
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(ws=>{
    const w=ws.find(x=>x.url===url);return w?w.focus():self.clients.openWindow(url)}));
});
