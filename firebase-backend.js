import { firebaseConfig } from './firebase-config.js';
export const configured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.authDomain && firebaseConfig.appId);
const OWNER='legacybuildersyyc@gmail.com';
const PRODUCTS='oyo_store_products_v1', PRIVATE='oyo_store_private_products_v1', REQUESTS='oyo_store_requests_v1';
const sdk='https://www.gstatic.com/firebasejs/11.10.0/';
let pending;
async function services(){
  if(!configured) throw Error('Firebase setup is not complete.');
  return pending ||= Promise.all(['app','auth','firestore','storage'].map(x=>import(sdk+'firebase-'+x+'.js'))).then(([a,h,f,s])=>{
    const app=a.initializeApp(firebaseConfig);
    return {h,f,s,auth:h.getAuth(app),db:f.getFirestore(app),app};
  });
}
async function isOwner(user){
  if(!user || user.email!==OWNER || !user.emailVerified)return false;
  const token=await user.getIdTokenResult();
  return token.claims.email===OWNER && token.claims.email_verified===true && token.signInProvider==='google.com';
}
export async function watchOwner(cb,fail=()=>{}){
  if(!configured){cb(false);return;}
  try{const {h,auth}=await services();return h.onAuthStateChanged(auth,async u=>{try{cb(await isOwner(u))}catch(e){cb(false);fail(e)}},fail)}catch(e){cb(false);fail(e)}
}
export async function signInOwner(){
  const {h,auth}=await services();const provider=new h.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account',login_hint:OWNER});
  const {user}=await h.signInWithPopup(auth,provider);
  if(!await isOwner(user)){await h.signOut(auth);throw Error('This Google account is not authorized.')}
}
export async function signOutOwner(){const {h,auth}=await services();await h.signOut(auth)}
async function ownerServices(){const x=await services();if(!await isOwner(x.auth.currentUser))throw Error('Owner access required.');return x}
function row(d){const x=d.data();for(const k of ['created_at','updated_at'])if(x[k]?.toDate)x[k]=x[k].toDate().toISOString();return {...x,id:d.id}}
export async function loadProducts(){const {f,db}=await services();return (await f.getDocs(f.query(f.collection(db,PRODUCTS),f.where('visibility','==','Published')))).docs.map(row)}
export async function submitRequest(d){
 const {f,db}=await services();let booking=d.kind==='booking';
 const obj={kind:booking?'booking':'inquiry',name:String(d.name||'').trim(),email:String(d.email||'').trim(),subject:String(booking?d.service:d.interest||'General inquiry'),message:booking?'Consultation requested.':String(d.message||'').trim(),preferred_date:booking?String(d.date||''):'',preferred_time:booking?String(d.time||''):'',status:'new',created_at:f.serverTimestamp()};
 if(!obj.name||obj.name.length>120||!obj.email||obj.email.length>254||!obj.message||obj.message.length>3000)throw Error('Please check the name, email and message length.');
 await f.addDoc(f.collection(db,REQUESTS),obj);
}
export async function getAdminData(){
 const {f,db}=await ownerServices();const [p,m,r]=await Promise.all([f.getDocs(f.collection(db,PRODUCTS)),f.getDocs(f.collection(db,PRIVATE)),f.getDocs(f.collection(db,REQUESTS))]);
 const meta=new Map(m.docs.map(d=>[d.id,d.data()]));return {products:p.docs.map(d=>({...row(d),...meta.get(d.id)})),requests:r.docs.map(row).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)))};
}
function validUrl(v){if(!v)return '';const u=new URL(v);if(u.protocol!=='https:')throw Error('Use HTTPS links.');return u.href}
function checkout(v){if(!v)return '';const url=validUrl(v),host=new URL(url).hostname;if(!['paypal.com','www.paypal.com','paypal.me','www.paypal.me','square.link','checkout.square.site','squareup.com','www.squareup.com'].includes(host))throw Error('Use a PayPal or Square checkout link.');return url}
export async function saveProduct(form){
 const {f,s,db,app,auth}=await ownerServices();const v=k=>String(form.get(k)||'').trim();
 const existing=v('id'),ref=existing?f.doc(db,PRODUCTS,existing):f.doc(f.collection(db,PRODUCTS));
 const price=Number(v('price')),visibility=v('visibility');
 const p={name:v('name'),category:v('category'),description:v('description'),price,billing:v('billing'),paypal:checkout(v('paypal')),demo:validUrl(v('demo')),image:validUrl(v('image')),video:validUrl(v('video')),visibility,updated_at:f.serverTimestamp()};
 if(!p.name||p.name.length>120||!p.category||p.category.length>80||!p.description||p.description.length>3000||!Number.isFinite(price)||price<0||!['One-time','Monthly','Yearly'].includes(p.billing)||!['Published','Draft','Coming soon'].includes(visibility))throw Error('Check the product fields.');
 if(visibility==='Published'&&!p.paypal)throw Error('Add a PayPal or Square checkout link before publishing.');
 let metaRef=f.doc(db,PRIVATE,ref.id),old=await f.getDoc(metaRef),meta=old.exists()?old.data():{},file=form.get('package');
 if(file?.size){if(file.size>20*1024*1024)throw Error('Package is limited to 20 MB.');if(!firebaseConfig.storageBucket)throw Error('Firebase Storage is not configured.');
 const storage=s.getStorage(app),path='oyo_store_packages_v1/'+auth.currentUser.uid+'/'+ref.id+'/'+crypto.randomUUID()+'/'+file.name.replace(/[^a-zA-Z0-9._-]/g,'_');
 await s.uploadBytes(s.ref(storage,path),file,{contentType:'application/octet-stream'});meta={file_name:file.name,file_path:path};
 }
 const batch=f.writeBatch(db);batch.set(ref,p);if(meta.file_path)batch.set(metaRef,meta);await batch.commit();return {id:ref.id,visibility};
}
export async function updateRequest(id,status){const {f,db}=await ownerServices();if(!['new','contacted','closed'].includes(status))throw Error('Invalid status');await f.updateDoc(f.doc(db,REQUESTS,id),{status})}
export async function downloadPackage(id){
 const {f,s,db,app}=await ownerServices();let snap=await f.getDoc(f.doc(db,PRIVATE,id));if(!snap.exists())throw Error('No package stored.');let m=snap.data();const blob=await s.getBlob(s.ref(s.getStorage(app),m.file_path),20*1024*1024);let url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=m.file_name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
