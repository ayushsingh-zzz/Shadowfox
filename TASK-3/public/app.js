const $ = s => document.querySelector(s);
const grid = $('#item-grid');
let activeType = 'all', searchTimer, currentUser = null, selectedPhotoData = '';
const icons = { Electronics:'🎧',Accessories:'🎒',Stationery:'📓',Clothing:'🧥','Personal items':'🔑',Other:'📦' };
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const prettyDate = date => new Date(`${date}T12:00:00`).toLocaleDateString('en-IN',{day:'numeric',month:'short'});
async function api(url, options={}) {
  const response=await fetch(url,{credentials:'same-origin',...options,headers:{...(options.body?{'Content-Type':'application/json'}:{}),...(options.headers||{})}});
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(result.error||'Something went wrong.');
  return result;
}
function openModal(id){$(id).classList.remove('hidden');document.body.style.overflow='hidden';}
function closeModals(){document.querySelectorAll('.modal-backdrop').forEach(x=>x.classList.add('hidden'));document.body.style.overflow='';}
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),3000);}
function showAuth(){ $('#auth-message').textContent='';$('#auth-message').className='form-message';openModal('#auth-modal'); }
function authMode(){const mode=$('[name="authMode"]:checked').value;$('#auth-name-wrap').classList.toggle('hidden',mode!=='register');$('#auth-title').innerHTML=mode==='register'?'Create your <em>account.</em>':'Good to have you <em>here.</em>';$('#auth-submit').innerHTML=(mode==='register'?'Create account':'Sign in')+' <span>↗</span>';$('#auth-form [name="password"]').autocomplete=mode==='register'?'new-password':'current-password';}
async function refreshUser(){const {user}=await api('/api/me');currentUser=user;$('#auth-button').textContent=user?'Sign out':'Sign in';$('#account-link').classList.toggle('hidden',!user);$('#admin-link').classList.toggle('hidden',!user||user.role!=='admin');}
async function loadStats(){try{const s=await api('/api/stats');$('#stat-total').textContent=s.total;$('#stat-lost').textContent=s.lost;$('#stat-found').textContent=s.found;$('#stat-reunited').textContent=s.reunited;}catch{}}
async function loadItems(){const params=new URLSearchParams({q:$('#search').value,type:activeType,category:$('#category-filter').value});grid.innerHTML='<div class="loading-state">Gathering the community’s posts<span>…</span></div>';try{const {items}=await api(`/api/items?${params}`);$('#result-count').textContent=`${items.length} ${items.length===1?'item':'items'} to look through`;$('#empty-state').classList.toggle('hidden',items.length!==0);grid.innerHTML=items.map(item=>`<article class="item-card"><div class="item-visual ${item.imageData?'has-photo':''}">${item.imageData?`<img class="item-photo" src="${item.imageData}" alt="${esc(item.title)}">`:`<span class="item-emoji">${icons[item.category]||'📦'}</span>`}<span class="type-tag ${esc(item.type)}">${item.type==='lost'?'LOST ITEM':'FOUND ITEM'}</span></div><div class="item-body"><div class="item-meta"><span class="category-tag">${esc(item.category)}</span><span>${prettyDate(item.date)}</span></div><h3>${esc(item.title)}</h3><p class="item-description">${esc(item.description)}</p><div class="item-location"><span>⌖</span>${esc(item.location)}</div><div class="item-footer"><span class="item-date">Posted ${prettyDate(item.createdAt.slice(0,10))}</span><button class="claim-button" data-claim="${esc(item.id)}" data-title="${esc(item.title)}">${item.type==='found'?'This might be mine ↗':'I have a lead ↗'}</button></div></div></article>`).join('');}catch{grid.innerHTML='<div class="loading-state">We could not reach the board. Please refresh and try again.</div>';}}
document.querySelectorAll('[data-open-report]').forEach(b=>b.addEventListener('click',()=>{if(!currentUser)return showAuth();$('#report-form').reset();selectedPhotoData='';$('#photo-preview').classList.add('hidden');$('#photo-preview-image').removeAttribute('src');$('#report-message').textContent='';$('#report-form [name="date"]').value=new Date().toISOString().slice(0,10);openModal('#report-modal');}));
document.querySelectorAll('[data-close-modal]').forEach(b=>b.addEventListener('click',closeModals));
document.querySelectorAll('.modal-backdrop').forEach(b=>b.addEventListener('click',e=>{if(e.target===b)closeModals();}));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModals();if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();$('#search').focus();}});
document.querySelectorAll('[data-type]').forEach(b=>b.addEventListener('click',()=>{activeType=b.dataset.type;document.querySelectorAll('[data-type]').forEach(x=>x.classList.toggle('selected',x===b));loadItems();}));
$('#search').addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(loadItems,220);});$('#category-filter').addEventListener('change',loadItems);
$('#auth-button').addEventListener('click',async()=>{if(currentUser){try{await api('/api/auth/logout',{method:'POST'});currentUser=null;await refreshUser();toast('You have signed out.');}catch(e){toast(e.message);}}else showAuth();});
document.querySelectorAll('[name="authMode"]').forEach(x=>x.addEventListener('change',authMode));
$('#auth-form').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget,button=$('#auth-submit'),message=$('#auth-message'),mode=$('[name="authMode"]:checked').value;button.disabled=true;message.textContent='';const data=Object.fromEntries(new FormData(form).entries());try{await api(`/api/auth/${mode}`,{method:'POST',body:JSON.stringify(data)});await refreshUser();closeModals();form.reset();authMode();toast(mode==='register'?'Your account is ready.':'Welcome back.');}catch(err){message.textContent=err.message;}finally{button.disabled=false;}});
grid.addEventListener('click',e=>{const b=e.target.closest('[data-claim]');if(!b)return;if(!currentUser)return showAuth();$('#claim-form').reset();$('#claim-form [name="itemId"]').value=b.dataset.claim;$('#claim-item-name').textContent=`You’re reaching out about “${b.dataset.title}”. Share a detail that helps verify the match.`;$('#claim-message').textContent='';openModal('#claim-modal');});
$('#item-photo').addEventListener('change',async e=>{
  const file=e.target.files[0];if(!file)return;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)){toast('Choose a JPG, PNG or WebP image.');e.target.value='';return;}
  if(file.size>2*1024*1024){toast('Please choose an image smaller than 2 MB.');e.target.value='';return;}
  try{
    const dataUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});
    const image=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=dataUrl;});
    const scale=Math.min(1,1000/Math.max(image.width,image.height)),canvas=document.createElement('canvas');
    canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    selectedPhotoData=canvas.toDataURL('image/webp',0.78);
    if(selectedPhotoData.length>1500000)throw new Error('The photo is still too large. Please choose another image.');
    $('#photo-preview-image').src=selectedPhotoData;$('#photo-preview').classList.remove('hidden');
  }catch(err){selectedPhotoData='';e.target.value='';toast(err.message||'Could not read that image.');}
});
$('#remove-photo').addEventListener('click',()=>{selectedPhotoData='';$('#item-photo').value='';$('#photo-preview').classList.add('hidden');$('#photo-preview-image').removeAttribute('src');});
$('#report-form').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget,button=form.querySelector('[type="submit"]'),message=$('#report-message');button.disabled=true;button.textContent='Publishing…';try{const data=Object.fromEntries(new FormData(form).entries());delete data.photo;data.imageData=selectedPhotoData;const result=await api('/api/items',{method:'POST',body:JSON.stringify(data)});message.textContent=result.message;message.className='form-message success';await loadItems();await loadStats();setTimeout(()=>{closeModals();toast('Your post is live on the board.');},700);}catch(err){message.textContent=err.message;if(err.message.includes('sign in')){closeModals();showAuth();}}finally{button.disabled=false;button.innerHTML='Publish to the board <span>↗</span>';}});
$('#claim-form').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget,button=form.querySelector('[type="submit"]'),message=$('#claim-message');button.disabled=true;button.textContent='Sending…';try{const data=Object.fromEntries(new FormData(form).entries());const result=await api('/api/claims',{method:'POST',body:JSON.stringify(data)});message.textContent=result.message;message.className='form-message success';setTimeout(()=>{closeModals();toast('Your claim request has been sent.');},900);}catch(err){message.textContent=err.message;}finally{button.disabled=false;button.innerHTML='Send claim request <span>↗</span>';}});
authMode();refreshUser().catch(()=>{});loadStats();loadItems();
