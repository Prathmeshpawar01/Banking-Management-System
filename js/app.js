const STORE = 'northstar_banking_demo_v1';
const SESSION = 'northstar_banking_session_v1';
const $ = id => document.getElementById(id);
const money = n => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:2}).format(Number(n||0));
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state = loadState(), currentAction = 'deposit', balanceVisible = true, authMode = 'login';

function loadState(){
  try { const value = JSON.parse(localStorage.getItem(STORE)); if(value && Array.isArray(value.users)) return value; } catch {}
  return {users:[],transactions:[]};
}
function save(){ localStorage.setItem(STORE,JSON.stringify(state)); }
function activeUser(){ const id=localStorage.getItem(SESSION); return state.users.find(u=>u.id===id) || null; }
function id(){ return 'id-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8); }
function ref(){ return 'NS-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase(); }
function makeAccount(){ let n; do { n=String(Math.floor(100000000000+Math.random()*900000000000)); } while(state.users.some(u=>u.account===n)); return n; }
function tx(userId,type,amount,description,related=''){ state.transactions.push({id:id(),reference:ref(),userId,type,amount:Number(amount),description,related,date:new Date().toISOString()}); }
function showAuth(){ $('authScreen').classList.remove('hidden'); document.querySelector('.app').classList.add('hidden'); }
function showApp(){ $('authScreen').classList.add('hidden'); document.querySelector('.app').classList.remove('hidden'); render(); }
function setAuthMode(mode){
  authMode=mode; const registering=mode==='register';
  $('authTitle').textContent=registering?'Create your account':'Sign in to your account';
  $('authSubmit').textContent=registering?'Create account':'Sign in';
  document.querySelector('.name-field').classList.toggle('hidden',!registering);
  document.querySelector('.type-field').classList.toggle('hidden',!registering);
  document.querySelectorAll('[data-auth]').forEach(b=>b.classList.toggle('selected',b.dataset.auth===mode));
  $('authMessage').textContent='';
}
document.querySelectorAll('[data-auth]').forEach(b=>b.addEventListener('click',()=>setAuthMode(b.dataset.auth)));
$('authForm').addEventListener('submit',e=>{
  e.preventDefault(); const email=$('authEmail').value.trim().toLowerCase(), password=$('authPassword').value;
  if(authMode==='register'){
    const name=$('authName').value.trim();
    if(name.length<2){authMessage('Please enter your full name.');return;}
    if(password.length<4){authMessage('Password must contain at least 4 characters.');return;}
    if(state.users.some(u=>u.email===email)){authMessage('This email already has a demo account.');return;}
    const user={id:id(),name,email,password,account:makeAccount(),type:$('authType').value,balance:1000,created:new Date().toISOString()};
    state.users.push(user); tx(user.id,'DEPOSIT',1000,'Demo opening balance'); save();
    $('authPassword').value=''; setAuthMode('login'); $('authEmail').value=email; authMessage('Demo account created. Sign in with your details.','success');
  } else {
    const user=state.users.find(u=>u.email===email && u.password===password);
    if(!user){authMessage('Email or password is incorrect.');return;}
    localStorage.setItem(SESSION,user.id); showApp();
  }
});
function authMessage(message,kind='error'){ $('authMessage').textContent=message; $('authMessage').className='form-message '+(kind==='success'?'success':''); }
$('demoLogin').addEventListener('click',()=>{
  let user=state.users.find(u=>u.email==='demo@northstar.local');
  if(!user){user={id:id(),name:'Demo Customer',email:'demo@northstar.local',password:'demo1234',account:makeAccount(),type:'Savings',balance:248650,created:new Date().toISOString()};state.users.push(user);tx(user.id,'DEPOSIT',248650,'Sample demo opening balance');save();}
  localStorage.setItem(SESSION,user.id);showApp();
});
function render(){
  const user=activeUser(); if(!user){showAuth();return;}
  $('headerName').textContent=user.name; $('headerAvatar').textContent=user.name[0].toUpperCase();
  $('welcomeName').textContent=user.name.split(' ')[0]; $('today').textContent=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  $('accountTypeChip').textContent=user.type+' account'; $('maskedAccount').textContent='•••• •••• '+user.account.slice(-4);
  $('balanceValue').textContent=balanceVisible?money(user.balance):'₹ ••••••••';
  $('toggleBalance').textContent=balanceVisible?'◉':'◎';
  const own=state.transactions.filter(t=>t.userId===user.id).sort((a,b)=>new Date(b.date)-new Date(a.date));
  renderTable($('recentTable'),own.slice(0,5)); renderTable($('allTransactions'),filterTransactions(own));
  const recent=own.slice(0,5);
  $('moneyIn').textContent=money(recent.filter(t=>['DEPOSIT','TRANSFER_IN'].includes(t.type)).reduce((s,t)=>s+t.amount,0));
  $('moneyOut').textContent=money(recent.filter(t=>['WITHDRAWAL','TRANSFER_OUT'].includes(t.type)).reduce((s,t)=>s+t.amount,0));
  $('profileAvatar').textContent=user.name[0].toUpperCase(); $('profileName').textContent=user.name;
  $('profileFullName').textContent=user.name; $('profileEmail').textContent=user.email; $('profileAccount').textContent=user.account;
  $('profileType').textContent=user.type; $('profileBalance').textContent=money(user.balance);
  $('profileSince').textContent=new Date(user.created).toLocaleDateString('en-IN');
}
function filterTransactions(items){
  const filter=$('filterTransactions').value, search=$('searchTransactions').value.trim().toLowerCase();
  return items.filter(t=>(filter==='ALL'||t.type===filter)&&[label(t.type),t.reference,t.description,t.related].join(' ').toLowerCase().includes(search));
}
function label(type){return ({DEPOSIT:'Deposit',WITHDRAWAL:'Withdrawal',TRANSFER_IN:'Transfer received',TRANSFER_OUT:'Transfer sent'})[type]||type;}
function renderTable(container,items){
  if(!items.length){container.innerHTML='<div class="empty-state"><b>No transactions found</b>Your account activity will appear here.</div>';return;}
  container.innerHTML=`<table><thead><tr><th>TRANSACTION</th><th>DATE</th><th>REFERENCE</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>${items.map(t=>{
    const incoming=['DEPOSIT','TRANSFER_IN'].includes(t.type);
    return `<tr><td><div class="tx-title"><span class="tx-bubble ${incoming?'in':'out'}">${incoming?'↓':'↑'}</span><span><b>${escapeHtml(label(t.type))}</b><small>${escapeHtml(t.description)}</small></span></div></td><td>${new Date(t.date).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</td><td>${escapeHtml(t.reference)}</td><td class="${incoming?'amount-in':'amount-out'}">${incoming?'+':'−'}${money(t.amount)}</td><td><span class="status">● Completed</span></td></tr>`;
  }).join('')}</tbody></table>`;
}
function navigate(page){
  document.querySelectorAll('.page').forEach(p=>p.classList.add('hidden'));
  $(page+'Page').classList.remove('hidden');
  document.querySelectorAll('.nav-link[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
  $('pageCrumb').textContent=page[0].toUpperCase()+page.slice(1);
  $('sidebar').classList.remove('open'); render();
}
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.page)));
document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>openModal(b.dataset.action)));
$('toggleBalance').addEventListener('click',()=>{balanceVisible=!balanceVisible;render();});
$('menuBtn').addEventListener('click',()=>$('sidebar').classList.toggle('open'));
$('logoutBtn').addEventListener('click',()=>{localStorage.removeItem(SESSION);showAuth();setAuthMode('login');});
$('searchTransactions').addEventListener('input',render);
$('filterTransactions').addEventListener('change',render);
function openModal(action){
  currentAction=action;
  const titles={deposit:'Deposit funds',withdraw:'Withdraw funds',transfer:'Transfer money'};
  const descriptions={deposit:'Add demo funds to your account.',withdraw:'Withdraw funds from your available balance.',transfer:'Send demo funds to another browser account.'};
  $('modalTitle').textContent=titles[action]; $('modalDescription').textContent=descriptions[action];
  $('confirmAction').textContent='Confirm '+action; $('recipientField').classList.toggle('hidden',action!=='transfer');
  $('formMessage').textContent=''; $('formMessage').className='form-message'; $('amountInput').value=''; $('recipientInput').value='';
  $('modalBackdrop').classList.remove('hidden'); $('amountInput').focus();
}
function closeModal(){$('modalBackdrop').classList.add('hidden');}
$('closeModal').addEventListener('click',closeModal);
$('modalBackdrop').addEventListener('click',e=>{if(e.target===$('modalBackdrop'))closeModal();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
$('transactionForm').addEventListener('submit',e=>{
  e.preventDefault(); const user=activeUser(),amount=Number($('amountInput').value);
  if(!Number.isFinite(amount)||amount<=0||amount>1000000){formMessage('Enter an amount between ₹1 and ₹10,00,000.');return;}
  if(currentAction==='withdraw'&&user.balance<amount){formMessage('Insufficient balance.');return;}
  if(currentAction==='transfer'){
    const account=$('recipientInput').value.trim(),recipient=state.users.find(u=>u.account===account);
    if(!/^\d{12}$/.test(account)){formMessage('Enter a valid 12-digit account number.');return;}
    if(!recipient){formMessage('Recipient not found. Create another demo account in this browser first.');return;}
    if(recipient.id===user.id){formMessage('You cannot transfer to your own account.');return;}
    if(user.balance<amount){formMessage('Insufficient balance.');return;}
    user.balance-=amount;recipient.balance+=amount;
    tx(user.id,'TRANSFER_OUT',amount,'Transfer to '+recipient.name,recipient.account);
    tx(recipient.id,'TRANSFER_IN',amount,'Transfer from '+user.name,user.account);
  } else if(currentAction==='deposit'){
    user.balance+=amount;tx(user.id,'DEPOSIT',amount,'Cash deposit (demo)');
  } else {
    user.balance-=amount;tx(user.id,'WITHDRAWAL',amount,'Cash withdrawal (demo)');
  }
  save(); render(); formMessage('Transaction completed successfully.','success');
  setTimeout(closeModal,800);
});
function formMessage(message,kind='error'){$('formMessage').textContent=message;$('formMessage').className='form-message '+(kind==='success'?'success':'');}
$('today').textContent=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
if(activeUser())showApp();else{showAuth();setAuthMode('login');}
