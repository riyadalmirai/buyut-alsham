'use strict';
const form = byId('entry'), result = byId('result');
let rotation = 0;
async function turn(amount) {
  const target = {10:0,20:240,25:120}[amount];
  rotation += 720 + (target - rotation % 360 + 360) % 360;
  byId('wheel').style.transform = 'rotate('+rotation+'deg)';
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) await new Promise(done=>setTimeout(done,1550));
}
function ticket(r) {
  result.textContent = (r.redeemed?'تم استلام جائزتك':'جائزتك من منتجات بيوت الشام')+' · '+r.amount+' ريال. رمز الاستلام';
  const code=document.createElement('span'); code.className='receipt'; code.textContent=r.receipt;
  result.append(code,document.createTextNode('احتفظ بصورة للرمز. تنتهي الصلاحية عند '+dateText(r.expires)+' بتوقيت الرياض.'));
}
async function init(){
  if(!ready){
    byId('state').textContent='معاينة للتجربة فقط. الجوائز المعروضة تجريبية.';
    byId('demo').hidden=false; return;
  }
  const incoming=location.hash.slice(1);
  if(uuid.test(incoming)){form.elements.code.value=incoming;history.replaceState(null,'',location.pathname);}
  try {
    const saved=JSON.parse(sessionStorage.getItem('shamReceipt'));
    if(saved && Date.parse(saved.expires)>Date.now()) ticket(saved);
  } catch {}
  try {
    const info=await rpc('info');
    byId('state').textContent=info.active?'خذ رمزك المجاني من الكاشير وشارك.':'المشاركة مغلقة حاليًا.';
    form.hidden=!info.active;
    if(info.license && info.starts && info.ends) byId('dates').textContent='ترخيص '+info.license+' · من '+dateText(info.starts)+' إلى '+dateText(info.ends)+' بتوقيت الرياض.';
  } catch(e){byId('state').textContent=e.message;}
}
byId('try').onclick=async e=>{
  const b=e.currentTarget; b.disabled=true;
  const a=[10,20,25][Math.floor(Math.random()*3)];
  await turn(a); result.textContent='نتيجة تجريبية · '+a+' ريال'; b.disabled=false;
};
form.onsubmit=async e=>{
  e.preventDefault(); const code=form.elements.code.value.trim(), b=form.querySelector('button');
  if(!uuid.test(code)){result.textContent='تحقق من رمز المشاركة المنسوخ من الكاشير.';return;}
  b.disabled=true; result.textContent='جارٍ التحقق من المشاركة…';
  try{
    const r=await rpc('spin',{p_code:code,p_phone:form.elements.phone.value.trim()});
    try{sessionStorage.setItem('shamReceipt',JSON.stringify(r));}catch{}
    await turn(r.amount); ticket(r); form.reset(); form.hidden=true;
  } catch(err){result.textContent=err.message;} finally{b.disabled=false;}
};
init();
