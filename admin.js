'use strict';
const notice=byId('notice'), desk=byId('desk');
const fragment=new URLSearchParams(location.hash.slice(1));
let token=fragment.get('access_token') || sessionStorage.getItem('shamStaff');
if(location.hash) history.replaceState(null,'',location.pathname);
const staff=(name,data={})=>rpc(name,data,token);
async function stats(){
  const s=await staff('stats');
  byId('stats').textContent='المشاركات '+s.won+' · الجوائز المسلّمة '+s.redeemed+' · الميزانية المتبقية '+s.remaining+' ريال';
}
async function start(){
  if(!ready){notice.textContent='لوحة الموظفين تتاح عند ربط المشروع.';byId('signin').hidden=true;return;}
  if(!token)return;
  try{await stats();sessionStorage.setItem('shamStaff',token);desk.hidden=false;byId('login').hidden=true;}
  catch(e){sessionStorage.removeItem('shamStaff');token=null;notice.textContent=e.message;}
}
function action(button,fn){
  button.disabled=true;notice.textContent='';
  return fn().catch(e=>notice.textContent=e.message).finally(()=>button.disabled=false);
}
byId('signin').onsubmit=e=>{
  e.preventDefault();const f=e.currentTarget;
  action(f.querySelector('button'),async()=>{
    await api('/auth/v1/otp?redirect_to='+encodeURIComponent(location.origin+location.pathname),{email:f.elements.email.value,create_user:false});
    notice.textContent='راجع بريد الموظف وافتح رابط الدخول.';});
};
byId('issue').onclick=e=>action(e.currentTarget,async()=>{
  const code=await staff('issue');byId('newcode').textContent=code;byId('newcode').hidden=false;
  byId('share').href=new URL('./#'+code,location.href);byId('share').hidden=false;
});
byId('claim').onsubmit=e=>{
  e.preventDefault();const f=e.currentTarget;const receipt=f.elements.receipt.value.trim();
  if(!uuid.test(receipt)){notice.textContent='تحقق من رمز الاستلام.';return;}
  action(f.querySelector('button'),async()=>{
    const amount=await staff('redeem',{p_receipt:receipt});
    notice.textContent='تم تسجيل تسليم جائزة بقيمة '+amount+' ريال.'; f.reset();await stats();});
};
byId('refresh').onclick=e=>action(e.currentTarget,stats);
byId('logout').onclick=async()=>{try{await api('/auth/v1/logout',{},token);}finally{sessionStorage.removeItem('shamStaff');location.reload();}};
start();
