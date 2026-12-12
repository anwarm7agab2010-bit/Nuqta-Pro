let token=localStorage.getItem('np_token'),store=JSON.parse(localStorage.getItem('np_store')||'null');
const $=s=>document.querySelector(s);
const data=f=>Object.fromEntries(new FormData(f).entries());
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function api(p,o={}){const r=await fetch('/api'+p,{...o,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})}});const d=await r.json();if(!r.ok)throw Error(d.error||'تعذر تنفيذ الطلب');return d}
function login(d){token=d.token;store=d.store;localStorage.setItem('np_token',token);localStorage.setItem('np_store',JSON.stringify(store));show()}
function logout(){token=null;store=null;localStorage.removeItem('np_token');localStorage.removeItem('np_store');$('#auth').classList.remove('hide');$('#dash').classList.add('hide');$('#logout').classList.add('hide')}
function show(){$('#auth').classList.add('hide');$('#dash').classList.remove('hide');$('#logout').classList.remove('hide');$('#welcome').textContent='مرحباً، '+store.name;load()}
async function load(){try{const d=await api('/dashboard');for(const k of ['customers','cards','stamps','rewards','redemptions'])$('#'+k).textContent=d[k];const c=await api('/customers');$('#customerList').innerHTML=c.map(x=>'<p>'+esc(x.name)+'، '+esc(x.phone)+'، '+x.stamps+' أختام</p>').join('')||'لا يوجد عملاء';const r=await api('/rewards');$('#rewardList').innerHTML=r.map(x=>'<p>'+esc(x.title)+'، '+x.stamps_required+' أختام، رقم '+x.id+'</p>').join('')||'لا توجد مكافآت'}catch(e){if(e.message.includes('تسجيل'))logout()}}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('selected',x===b));$('#login').classList.toggle('hide',b.dataset.tab!=='login');$('#register').classList.toggle('hide',b.dataset.tab!=='register')});
$('#login').onsubmit=async e=>{e.preventDefault();try{login(await api('/auth/login',{method:'POST',body:JSON.stringify(data(e.target))}))}catch(x){$('#msg').textContent=x.message}};
$('#register').onsubmit=async e=>{e.preventDefault();try{login(await api('/auth/register',{method:'POST',body:JSON.stringify(data(e.target))}))}catch(x){$('#msg').textContent=x.message}};
$('#logout').onclick=logout;
$('#customer').onsubmit=async e=>{e.preventDefault();try{const d=await api('/customers',{method:'POST',body:JSON.stringify(data(e.target))});$('#customerMsg').textContent='تم إنشاء البطاقة. رمزها: '+d.card.code;e.target.reset();load()}catch(x){$('#customerMsg').textContent=x.message}};
$('#reward').onsubmit=async e=>{e.preventDefault();try{await api('/rewards',{method:'POST',body:JSON.stringify(data(e.target))});e.target.reset();load()}catch(x){alert(x.message)}};
$('#stamp').onsubmit=async e=>{e.preventDefault();try{const d=await api('/stamps',{method:'POST',body:JSON.stringify(data(e.target))});$('#actionMsg').textContent='تمت إضافة ختم. المجموع: '+d.stamps;load()}catch(x){$('#actionMsg').textContent=x.message}};
if(token&&store)show();
async function loadSettings(){try{const s=await api('/settings');const f=$('#settings');if(f)for(const [k,v] of Object.entries(s))if(f.elements[k])f.elements[k].value=v;const j=await api('/settings');if($('#joinLink'))$('#joinLink').innerHTML='رابط انضمام العملاء: <a target="_blank" href="/join/'+encodeURIComponent(store.slug)+'">فتح صفحة الانضمام</a>';}catch(e){if($('#settingsMsg'))$('#settingsMsg').textContent=e.message}}
const settingsForm=$('#settings');if(settingsForm)settingsForm.onsubmit=async e=>{e.preventDefault();try{await api('/settings',{method:'PUT',body:JSON.stringify(data(e.target))});$('#settingsMsg').textContent='تم حفظ تصميم البطاقة';}catch(x){$('#settingsMsg').textContent=x.message}};
const oldShow=show;show=function(){oldShow();loadSettings()};

async function loadModules(){if(!token||!store)return;const safe=async(p)=>{try{return await api(p)}catch(e){return []}};
const branches=await safe('/branches');if(Array.isArray(branches))$('#branchList').innerHTML=branches.map(x=>'<p>'+esc(x.name)+'، '+esc(x.address||'')+'</p>').join('')||'لا توجد فروع';
const staff=await safe('/staff');if(Array.isArray(staff))$('#staffList').innerHTML=staff.map(x=>'<p>'+esc(x.name)+'، '+esc(x.email)+'، '+esc(x.role)+'</p>').join('')||'لا يوجد موظفون';
const campaigns=await safe('/campaigns');if(Array.isArray(campaigns))$('#campaignList').innerHTML=campaigns.map(x=>'<p>'+esc(x.title)+'، '+esc(x.status)+' <button type="button" data-queue="'+x.id+'">وضع في قائمة الإرسال</button></p>').join('');
const notes=await safe('/notifications');if(Array.isArray(notes))$('#notificationList').textContent='سجل الرسائل: '+notes.length+'، الرسائل تبقى في الانتظار حتى ربط مزود إرسال.';
const bill=await safe('/billing');if(bill&&bill.plan)$('#billingInfo').textContent='الخطة: '+bill.plan+'، الحالة: '+bill.status+'، المبلغ: '+bill.amount+' '+bill.currency;
const report=await safe('/reports/summary');if(report&&report.customers!==undefined)$('#reportSummary').textContent='العملاء '+report.customers+'، الأختام '+report.stamps+'، الاستبدالات '+report.redemptions+'، الحملات '+report.campaigns+'، الفروع '+report.branches;
try{const w=await api('/wallet/status');$('#walletStatus').textContent=w.message+' Apple: '+(w.appleConfigured?'جاهز':'غير مضبوط')+'، Google: '+(w.googleConfigured?'جاهز':'غير مضبوط')}catch(e){$('#walletStatus').textContent=e.message}
}
const bindForm=(id,p,onDone)=>{const f=$('#'+id);if(f)f.onsubmit=async e=>{e.preventDefault();try{const d=await api(p,{method:'POST',body:JSON.stringify(data(f))});f.reset();if(onDone)onDone(d);loadModules()}catch(x){alert(x.message)}}};
bindForm('branchForm','/branches');bindForm('staffForm','/staff');bindForm('campaignForm','/campaigns');
bindForm('billingForm','/billing/record',()=>$('#billingMsg').textContent='تم تسجيل بيانات الاشتراك.');
document.addEventListener('click',async e=>{if(e.target.dataset.queue){try{const d=await api('/campaigns/'+e.target.dataset.queue+'/queue',{method:'POST'});alert('تم وضع '+d.queued+' رسالة في الانتظار. '+d.note);loadModules()}catch(x){alert(x.message)}}});
$('#scanStamp').onclick=async()=>{try{const d=await api('/stamps',{method:'POST',body:JSON.stringify({cardCode:$('#scanCode').value.trim()})});$('#scanMsg').textContent='تم إضافة الختم. الرصيد: '+d.stamps;load()}catch(e){$('#scanMsg').textContent=e.message}};
$('#scanStart').onclick=async()=>{try{if(!('BarcodeDetector'in window))throw Error('هذا المتصفح لا يدعم قراءة QR بالكاميرا. أدخل الرمز يدوياً.');const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}),video=$('#qrVideo');video.srcObject=stream;await video.play();const detector=new BarcodeDetector({formats:['qr_code']});const scan=async()=>{if(video.readyState>=2){const codes=await detector.detect(video);if(codes.length){$('#scanCode').value=codes[0].rawValue.split('/').pop();stream.getTracks().forEach(t=>t.stop());$('#scanMsg').textContent='تمت قراءة الرمز.';return}}requestAnimationFrame(scan)};scan()}catch(e){$('#scanMsg').textContent=e.message}};
const priorShow=show;show=function(){priorShow();loadModules()};
if(token&&store){loadModules();loadSettings()}

const csvLink=$('#csvExport');if(csvLink)csvLink.onclick=async e=>{e.preventDefault();try{const r=await fetch('/api/reports/customers.csv',{headers:{Authorization:'Bearer '+token}});if(!r.ok)throw Error('تعذر تصدير التقرير');const blob=await r.blob(),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='nuqta-customers.csv';a.click();URL.revokeObjectURL(url)}catch(x){alert(x.message)}};
