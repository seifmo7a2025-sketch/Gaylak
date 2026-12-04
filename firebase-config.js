// ⚙️ ملف مشترك للتطبيقات التلاتة (index / admin / delivery) — كل المفاتيح هنا
import{initializeApp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import*as A from"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import*as F from"https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import{getMessaging,getToken,onMessage}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js";

// 🔑 مفاتيح Firebase (زي ما هي)
export const CFG={apiKey:"AIzaSyC_UpNMbtRbf4aYUMJYL_TkyFx4cbsWDC8",authDomain:"gaylak-e0a8a.firebaseapp.com",projectId:"gaylak-e0a8a",storageBucket:"gaylak-e0a8a.firebasestorage.app",messagingSenderId:"694534491619",appId:"1:694534491619:web:f9d90fa1f2e9116c07a4d6"};
export const VAPID="BLQ_TA0unMPGZUon9IoRUEmWYkf41OSqDJetZZ0jybbMhAbOyDhim2yVxcA4mdyqI7YyUvGXqfoCpYTXu4rM7es";
export const ADMIN_EMAILS=["seifmo7a2025@gmail.com"]; // إيميلات المديرين

// 🧭 دور الصفحة الحالية. كل دور له Firebase App مستقل = جلسة دخول مستقلة،
// فتسجيل دخول دليفري في تبويب مش بيطرد عميل أو مدير في تبويب تاني على نفس الدومين.
export const ROLE=/admin/i.test(location.pathname)?"admin":/delivery/i.test(location.pathname)?"courier":"customer";
export const app=initializeApp(CFG,ROLE),auth=A.getAuth(app),db=F.getFirestore(app);
export{A,F};
export const API_BASE=""; // لو التطبيق مغلّف بـ Capacitor بملفات محلية: حط هنا https://gaylak.vercel.app

// 📦 حالات الأوردر الموحدة
export const S={PENDING:"pending",ACCEPTED:"accepted_by_courier",PREPARING:"preparing",OUT:"out_for_delivery",DELIVERED:"delivered"};

export const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
export const beep=()=>{try{const c=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.type="sine";o.frequency.value=880;g.gain.value=.25;o.start();setTimeout(()=>{o.frequency.value=1100},250);setTimeout(()=>{o.stop();c.close()},700)}catch{}};

// 🔔 بيطلب من الـ API على Vercel يبعت إشعار FCM حقيقي. السيرفر بيتحقق من الأوردر والصلاحية ويحدد المستلمين والنص.
// event: order_created | dispatch | courier_accepted | prepared | out_for_delivery | delivered
export async function push(event,orderId){try{
  const u=auth.currentUser;if(!u)return;
  await fetch(API_BASE+"/api/notify",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+await u.getIdToken()},body:JSON.stringify({event,orderId}),keepalive:true});
}catch(e){console.warn("push",e)}}

// 🍞 إشعار بسيط جوه الصفحة لما تجيلك رسالة والتطبيق مفتوح
function toast(t,b){try{const d=document.createElement("div");
  d.style.cssText="position:fixed;top:calc(env(safe-area-inset-top,0px) + 10px);inset-inline:12px;z-index:9999;background:#2e1d14;color:#faf4ea;border-radius:18px;padding:12px 16px;font:700 .95rem Cairo,system-ui,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.35);border-inline-start:5px solid #b8742f;direction:rtl";
  d.innerHTML="<div></div><small style='font-weight:600;color:#e8d5bb'></small>";d.firstChild.textContent=t||"";d.lastChild.textContent=b||"";
  document.body.appendChild(d);setTimeout(()=>d.remove(),5000)}catch{}}

let curToken=null;
export async function enablePush(uid,role){try{
  if(!("Notification"in window)||!("serviceWorker"in navigator))return;
  if(Notification.permission==="denied")return;
  if(await Notification.requestPermission()!=="granted")return;
  const reg=await navigator.serviceWorker.register("/firebase-messaging-sw.js");
  await navigator.serviceWorker.ready;
  const m=getMessaging(app),token=await getToken(m,{vapidKey:VAPID,serviceWorkerRegistration:reg});
  if(!token)return;curToken=token;
  // tokens = كل أجهزة المستخدم (array)، token = آخر جهاز (للتوافق)
  await F.setDoc(F.doc(db,"users",uid),{token,tokens:F.arrayUnion(token),role,tokenAt:Date.now()},{merge:true});
  onMessage(m,p=>{beep();toast(p.notification?.title,p.notification?.body)});
}catch(e){console.warn("push",e)}}

// خروج: بيشيل توكن الجهاز ده من حساب المستخدم عشان إشعاراته ماتوصلش لجهاز مش بتاعه
export async function logout(){
  try{const u=auth.currentUser;if(u&&curToken)await F.updateDoc(F.doc(db,"users",u.uid),{tokens:F.arrayRemove(curToken)})}catch{}
  return A.signOut(auth)}

// 🎨 ستايل مشترك للوحة الإدارة وتطبيق الدليفري (نفس هوية index.html)
export const CSS=`
:root{--espresso:#2e1d14;--roast:#4a2e1f;--caramel:#b8742f;--latte:#e8d5bb;--cream:#faf4ea;--card:#fffdf8;--ink:#2b1c12;--muted:#7d6a5a;--line:#eadfcc;--ok:#1f8f55;--danger:#b3412e}
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
body{font-family:Cairo,system-ui,sans-serif;background:var(--cream);color:var(--ink);min-height:100vh;line-height:1.6;padding:0 14px calc(env(safe-area-inset-bottom,0px) + 40px)}
button,input{font:inherit;color:inherit}button{cursor:pointer;border:0}
a{color:var(--caramel);font-weight:700;text-decoration:none}
.top{background:var(--espresso);color:var(--cream);margin:0 -14px 16px;padding:calc(env(safe-area-inset-top,0px) + 22px) 20px 40px;border-radius:0 0 32px 32px;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:10px}
.top::after{content:"";position:absolute;left:-60px;top:-70px;width:190px;height:190px;border-radius:50%;border:28px solid rgba(184,116,47,.22);pointer-events:none}
.top h1{font-size:1.45rem;font-weight:900;position:relative;z-index:1}.top h1 small{display:block;font-size:.85rem;font-weight:600;color:var(--latte)}
.top .out{position:relative;z-index:1;background:rgba(255,255,255,.12);color:var(--cream);border-radius:12px;padding:8px 14px;font-weight:700;font-size:.85rem}
.wrap{max-width:760px;margin:-28px auto 0;position:relative;z-index:2}
.stats{display:flex;gap:10px;margin-bottom:14px}
.stats div{flex:1;background:var(--roast);color:var(--cream);border-radius:20px;padding:14px 10px;text-align:center;box-shadow:0 8px 20px rgba(46,29,20,.18);font-size:.85rem;font-weight:600;color:var(--latte)}
.stats b{display:block;font-size:1.7rem;font-weight:900;color:#fff;line-height:1.2}
.c{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:14px 16px;margin-bottom:12px;line-height:1.8;box-shadow:0 4px 14px rgba(46,29,20,.05)}
.c.hl{border-color:var(--caramel);box-shadow:0 0 0 2px rgba(184,116,47,.25)}
.c .hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}
.tag{display:inline-block;background:var(--latte);color:var(--roast);border-radius:999px;padding:1px 12px;font-size:.8rem;font-weight:700}
.tag.new{background:var(--caramel);color:#fff}.tag.ok{background:#d9f2e4;color:var(--ok)}
.row{color:var(--muted);font-size:.92rem}.row b{color:var(--ink)}
.btn{display:block;width:100%;background:var(--caramel);color:#fff;font-weight:900;border-radius:16px;padding:13px;margin-top:8px;box-shadow:0 6px 16px rgba(184,116,47,.3)}
.btn:active{transform:scale(.98)}.btn.dark{background:var(--espresso);box-shadow:none}.btn.green{background:var(--ok);box-shadow:none}
#map{height:270px;border-radius:22px;margin-bottom:14px;border:1px solid var(--line);z-index:1}
.empty{text-align:center;color:var(--muted);padding:34px 0;font-weight:600}
.sec{font-weight:900;margin:6px 4px 8px;font-size:1.05rem}
`;

// 🔐 ستايل شاشة الدخول
const AUTHCSS=`
#auth{position:fixed;inset:0;z-index:999;background:radial-gradient(circle at 85% 0,#4a2e1f 0,#2e1d14 62%);display:none;align-items:center;justify-content:center;padding:16px;overflow:auto;font-family:Cairo,system-ui,sans-serif;direction:rtl;color:#2b1c12}
#auth .sp{display:grid;justify-items:center;gap:10px;color:#faf4ea}
#auth .lg{width:78px;height:78px;border-radius:26px;background:#b8742f;display:grid;place-items:center;font-size:2.4rem;box-shadow:0 12px 30px rgba(0,0,0,.35)}
#auth .sp b{font-size:1.6rem;font-weight:900}
#auth .ld{width:26px;height:26px;border-radius:50%;border:3px solid rgba(250,244,234,.25);border-top-color:#b8742f;animation:aspin .8s linear infinite}
@keyframes aspin{to{transform:rotate(360deg)}}
#auth form{background:#faf4ea;border-radius:28px;padding:26px 22px 22px;width:100%;max-width:390px;display:grid;gap:11px;box-shadow:0 24px 60px rgba(0,0,0,.45);animation:aup .35s ease}
@keyframes aup{from{transform:translateY(24px);opacity:0}}
#auth .hd{text-align:center;margin-bottom:4px}
#auth .hd .lg{width:64px;height:64px;border-radius:22px;font-size:2rem;margin:-52px auto 10px;border:4px solid #faf4ea}
#auth .hd h2{font-size:1.45rem;font-weight:900;color:#2e1d14;line-height:1.3}
#auth .hd p{color:#7d6a5a;font-size:.9rem;margin-top:2px}
#auth label{display:grid;gap:4px;font-weight:700;font-size:.85rem}
#auth input{width:100%;padding:12px 14px;border:1.5px solid #eadfcc;border-radius:14px;background:#fffdf8;font:inherit;font-size:1rem;color:#2b1c12}
#auth input:focus{outline:none;border-color:#b8742f;box-shadow:0 0 0 3px rgba(184,116,47,.18)}
#auth .go{background:#b8742f;color:#fff;border:0;border-radius:15px;padding:14px;font:inherit;font-weight:900;font-size:1.05rem;box-shadow:0 8px 20px rgba(184,116,47,.35);cursor:pointer;margin-top:4px}
#auth .go:disabled{opacity:.6}
#auth .sw{text-align:center;color:#7d6a5a;font-size:.92rem}
#auth .sw a{color:#b8742f;font-weight:900;cursor:pointer}
#auth .box{background:#faf4ea;border-radius:28px;padding:26px 22px;width:100%;max-width:390px;text-align:center;display:grid;gap:12px;justify-items:center;box-shadow:0 24px 60px rgba(0,0,0,.45)}
#auth .box h2{font-size:1.05rem;font-weight:700;line-height:1.7}
#auth .box .go{width:100%}#auth .lnk{color:#b8742f;font-weight:700;cursor:pointer}
#am{color:#b3412e;font-size:.88rem;font-weight:700;text-align:center;min-height:0}
#am:empty{display:none}
`;

const ERR={"auth/invalid-credential":"الإيميل أو كلمة المرور غلط","auth/wrong-password":"كلمة المرور غلط","auth/user-not-found":"مفيش حساب بالإيميل ده","auth/invalid-email":"الإيميل مش مكتوب صح","auth/email-already-in-use":"الإيميل ده متسجل قبل كده، سجّل دخول","auth/weak-password":"كلمة المرور ضعيفة (٦ حروف على الأقل)","auth/too-many-requests":"محاولات كتير، جرّب بعد شوية","auth/network-request-failed":"مفيش اتصال بالإنترنت"};
const TXT={customer:["أهلاً بيك في جايلك","سجّل دخولك واطلب مشروبك ☕"],courier:["تطبيق الدليفري 🛵","سجّل دخولك لاستقبال الطلبات"],admin:["لوحة الإدارة","دخول المديرين فقط"]};
const RN={customer:"عميل",courier:"دليفري",admin:"مدير"};
const SPLASH='<div class="sp"><div class="lg">☕</div><b>جايلك</b><i class="ld"></i></div>';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// خطأ شبكة فعلي (مش خطأ صلاحيات ولا بيانات)
const isNet=e=>!navigator.onLine||["unavailable","deadline-exceeded","auth/network-request-failed"].includes(e?.code)||/offline|network|fetch/i.test(e?.message||"");

// شاشة دخول/تسجيل مشتركة — بتظهر فوراً أول ما الصفحة تفتح.
// role: customer | courier | admin (حساب الأدمن بيتعمل من Firebase Console ودخول بس)
// القاعدة: الخروج التلقائي بيحصل بس لما الدور فعلاً مش مطابق. أي مشكلة شبكة/قراءة = شاشة إعادة محاولة والجلسة تفضل زي ما هي.
export function authUI({role,onReady}){
  if(!document.getElementById("authcss"))document.head.insertAdjacentHTML("beforeend",`<style id="authcss">${AUTHCSS}</style>`);
  let el=document.getElementById("auth");
  if(!el){el=document.createElement("div");el.id="auth";document.body.prepend(el)}
  el.style.display="flex";if(!el.innerHTML.trim())el.innerHTML=SPLASH;
  let signup=false,notice="",done=null,pending=null,busy=false,lastUser=null;
  const draw=()=>{el.style.display="flex";const[t,s]=TXT[role]||TXT.customer;
    el.innerHTML=`<form novalidate><div class="hd"><div class="lg">☕</div><h2>${signup?"حساب جديد":t}</h2><p>${signup?"دقيقة واحدة وتبدأ تطلب":s}</p></div>
${signup?`<label>الاسم بالكامل<input id="an" autocomplete="name" placeholder="الاسم الثلاثي" required></label><label>رقم الموبايل<input id="ap" type="tel" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx" required></label>${role==="customer"?`<label>العنوان / المرحلة<input id="aa" placeholder="مثال: الفيلات - فيلا 25" required></label>`:""}`:""}
<label>الإيميل<input id="ae" type="email" autocomplete="email" placeholder="name@email.com" dir="ltr" required></label>
<label>كلمة المرور<input id="aw" type="password" autocomplete="${signup?"new-password":"current-password"}" placeholder="••••••" dir="ltr" required></label>
<p id="am">${notice}</p><button class="go">${signup?"إنشاء حساب":"دخول"}</button>
${role==="admin"?"":`<p class="sw">${signup?'عندك حساب؟ <a id="at">سجّل دخول</a>':'أول مرة؟ <a id="at">حساب جديد</a>'}</p>`}</form>`;
    notice="";
    const q=id=>el.querySelector("#"+id),v=id=>(q(id)?.value||"").trim();
    if(q("at"))q("at").onclick=()=>{signup=!signup;draw()};
    el.querySelector("form").onsubmit=async e=>{e.preventDefault();const b=el.querySelector(".go"),m=q("am");
      if(!v("ae")||v("aw").length<6){m.textContent="اكتب الإيميل وكلمة مرور ٦ حروف على الأقل";return}
      if(signup){if(v("an").length<3){m.textContent="اكتب اسمك بالكامل";return}
        if(!/^(\+?20|0)?1\d{9}$/.test(v("ap").replace(/[\s-]/g,""))){m.textContent="اكتب رقم موبايل صحيح (01xxxxxxxxx)";return}
        if(role==="customer"&&!v("aa")){m.textContent="اكتب العنوان / المرحلة";return}}
      b.disabled=true;m.textContent="";
      try{if(signup){pending={name:v("an"),phone:v("ap"),addr:v("aa")||"",role,email:v("ae")};
            const c=await A.createUserWithEmailAndPassword(auth,v("ae"),v("aw"));
            await F.setDoc(F.doc(db,"users",c.user.uid),pending,{merge:true})}
          else await A.signInWithEmailAndPassword(auth,v("ae"),v("aw"))}
      catch(err){b.disabled=false;m.textContent=ERR[err.code]||("خطأ: "+err.code)}}};

  // شاشة إعادة المحاولة (الجلسة بتفضل شغالة، مفيش signOut)
  const retry=(msg,u,withRetry=true)=>{el.style.display="flex";
    el.innerHTML=`<div class="box"><div class="lg">☕</div><h2>${msg}</h2>${withRetry?'<button class="go" id="rt">إعادة المحاولة</button>':""}<a class="lnk" id="lo">تسجيل خروج</a></div>`;
    if(withRetry)el.querySelector("#rt").onclick=()=>resolve(u);
    el.querySelector("#lo").onclick=()=>logout()};

  async function resolve(u){
    if(busy)return;busy=true;lastUser=u;el.style.display="flex";el.innerHTML=SPLASH;
    try{
      const ref=F.doc(db,"users",u.uid);let s=await F.getDoc(ref);
      for(let i=0;role!=="admin"&&i<8&&!s.exists();i++){
        if(pending&&i===2){try{await F.setDoc(ref,pending,{merge:true})}catch{}}   // تسجيل جديد: لو كتابة البروفايل فشلت نعيدها
        await sleep(500);s=await F.getDoc(ref)}
      const p=s.exists()?s.data():null;
      if(role==="admin"){
        if(!ADMIN_EMAILS.includes((u.email||"").toLowerCase())){notice="الحساب ده مش مدير";await A.signOut(auth);return}}
      else if(!p){return retry("ملف حسابك مش موجود. جرّب تاني أو سجّل خروج وأنشئ حساب جديد.",u)}
      else if(p.role!==role){notice=`الحساب ده حساب ${RN[p.role]||"تاني"}، مش مسموح له بتطبيق ال${RN[role]}. ادخل بحساب ${RN[role]}.`;await A.signOut(auth);return}
      done=u.uid;pending=null;el.style.display="none";onReady(u,p||{});
    }catch(e){
      console.warn("auth profile",e);
      if(isNet(e))retry("مفيش اتصال بالإنترنت. هنكمل أول ما النت يرجع.",u);
      else if(e?.code==="permission-denied")retry("مفيش صلاحية لقراءة بيانات حسابك. راجع قواعد Firestore.",u,false);
      else retry("حصلت مشكلة في تحميل بيانات حسابك.",u);
    }finally{busy=false}}

  // لو النت رجع وإحنا واقفين على شاشة الخطأ، نكمل لوحدنا
  addEventListener("online",()=>{if(lastUser&&done!==lastUser.uid&&auth.currentUser&&el.querySelector("#rt"))resolve(auth.currentUser)});
  A.onAuthStateChanged(auth,u=>{
    if(!u){done=null;lastUser=null;return draw()}
    if(done===u.uid)return;
    resolve(u)});
}
