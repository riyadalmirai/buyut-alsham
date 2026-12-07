'use strict';
const cfg = window.shamConfig;
const ready = /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cfg.url) && cfg.key.startsWith('sb_publishable_');
const byId = id => document.getElementById(id);
const messages = {
  CLOSED:'المشاركة مغلقة حاليًا.', FULL:'حُجزت جميع الجوائز المتاحة.',
  PHONE:'أدخل رقم جوال سعوديًا صحيحًا.', CODE:'رمز المشاركة غير صالح أو مستخدم.',
  DUPLICATE:'سبق أن شارك هذا الجوال في الحملة.', STAFF_ONLY:'هذا الحساب غير مخوّل بالدخول.',
  INVALID_RECEIPT:'الرمز غير صالح، أو انتهى يوم الاستلام، أو سُلمت الجائزة سابقًا.'
};
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
async function api(path, data, token) {
  if (!ready) throw Error('هذه نسخة معاينة محلية.');
  let res;
  try {
    res = await fetch(cfg.url + path, {method:'POST', headers:{apikey:cfg.key,'Content-Type':'application/json',...(token ? {Authorization:'Bearer '+token} : {})}, body:JSON.stringify(data)});
  } catch { throw Error('تعذر الاتصال. أعد المحاولة بنفس البيانات.'); }
  const body = await res.json().catch(()=>null);
  if (!res.ok) throw Error(messages[body?.message] || (res.status===401?'انتهت الجلسة. افتح رابط دخول جديدًا.':'تعذر تنفيذ الطلب. تحقق من البيانات والاتصال.'));
  return body;
}
const rpc = (name,data={},token) => api('/rest/v1/rpc/sham_'+name,data,token);
const dateText = t => new Intl.DateTimeFormat('ar-SA',{calendar:'gregory',timeZone:'Asia/Riyadh',dateStyle:'medium',timeStyle:'short'}).format(new Date(t));
