/* Carga Lancha – conexión con Firebase (Firestore + Authentication).
   No hace falta editar este archivo: la configuración va en firebase-config.js */
(()=>{
 const cfg=self.FIREBASE_CONFIG||{};
 if(!self.firebase||!cfg.apiKey||String(cfg.apiKey).startsWith('PEGAR')){
  self.claude=null;
  addEventListener('DOMContentLoaded',()=>{const s=document.getElementById('st');if(s){s.textContent='Falta configurar Firebase: edita el archivo firebase-config.js.';s.classList.add('show')}});
  return;
 }
 const app=firebase.initializeApp(cfg),auth=firebase.auth(),fs=firebase.firestore();
 try{fs.enablePersistence({synchronizeTabs:true}).catch(()=>{})}catch(e){}
 const authReady=new Promise(res=>{
  const off=auth.onAuthStateChanged(async u=>{
   if(!u){try{await auth.signInAnonymously()}catch(e){console.error(e);off();res(null)}return}
   off();res(u);
  });
 });
 const isAdminUser=u=>!!(u&&!u.isAnonymous&&u.email);

 /* ---- fotos: se guardan comprimidas dentro de Firestore (colección "fotos") ---- */
 const toDataURL=b=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result);f.onerror=j;f.readAsDataURL(b)});
 async function fit(blob){
  let d=await toDataURL(blob);if(d.length<=750000)return d;
  const bm=await createImageBitmap(blob);let side=Math.max(bm.width,bm.height),q=.75;
  for(let i=0;i<6&&d.length>750000;i++){
   side=Math.round(side*.8);q=Math.max(.5,q-.05);
   const k=Math.min(1,side/Math.max(bm.width,bm.height)),c=document.createElement('canvas');
   c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);
   d=c.toDataURL('image/jpeg',q);
  }
  return d;
 }
 const cache=new Map();
 self.blobURL=id=>{
  if(!cache.has(id))cache.set(id,(async()=>{
   const sn=await fs.collection('fotos').doc(String(id)).get();
   if(!sn.exists)throw new Error('foto no encontrada');
   const b=await (await fetch(sn.data().data)).blob();return URL.createObjectURL(b);
  })().catch(e=>{cache.delete(id);throw e}));
  return cache.get(id);
 };
 const fill=()=>{for(const im of document.querySelectorAll('img[data-blob]:not([data-done])')){im.dataset.done=1;self.blobURL(im.dataset.blob).then(u=>{im.src=u}).catch(()=>{im.alt='Foto no disponible'})}};
 new MutationObserver(fill).observe(document.documentElement,{childList:true,subtree:true});
 document.addEventListener('click',e=>{
  const a=e.target.closest?.('[data-blobhref]');if(!a)return;e.preventDefault();e.stopPropagation();
  const w=window.open('','_blank');self.blobURL(a.dataset.blobhref).then(u=>{if(w)w.location=u;else location.href=u}).catch(()=>{if(w)w.close()});
 },true);

 /* ---- sesión del administrador (Firebase Authentication, correo y contraseña) ---- */
 self.fbAdminLogin=async(email,pw)=>{await auth.signInWithEmailAndPassword(email,pw);return true};
 self.fbLogout=async()=>{try{await auth.signOut()}catch(e){}location.reload()};
 self.fbChangePass=async pw=>{const u=auth.currentUser;if(!isAdminUser(u))throw new Error('Solo el administrador');await u.updatePassword(pw)};
 self.fbAdminEmail=()=>isAdminUser(auth.currentUser)?auth.currentUser.email:'';

 const api={
  user:{isOwner:async()=>isAdminUser(await authReady)},
  /* includeMetadataChanges: avisa cuando el servidor confirma los datos guardados en el teléfono,
     aunque no hayan cambiado; sin esto la app creería que aún no ha leído la base de datos. */
  db:{collection:c=>{const r=fs.collection(c);return{doc:id=>id?r.doc(id):r.doc(),onSnapshot:(f,e)=>r.onSnapshot({includeMetadataChanges:true},f,e)}},
      doc:p=>{const r=fs.doc(p);return{get:()=>r.get(),set:d=>r.set(d),delete:()=>r.delete(),onSnapshot:(f,e)=>r.onSnapshot({includeMetadataChanges:true},f,e)}}},
  assets:{upload:async blob=>{
   const data=await fit(blob),ref=fs.collection('fotos').doc();
   await ref.set({data,t:new Date().toISOString()});
   return{id:ref.id,size:data.length};
  },delete:async id=>fs.collection('fotos').doc(String(id)).delete()},
  downloads:{save:async({filename,data})=>{
   const b=data instanceof Blob?data:new Blob([data]),u=URL.createObjectURL(b),a=document.createElement('a');
   a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);
   return{status:'saved'};
  }}
 };
 self.claude={use:async k=>{const u=await authReady;if(!u&&k!=='user')return null;return api[k]||null}};
})();
