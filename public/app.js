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
