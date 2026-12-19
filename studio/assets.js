let database;
function db() {
  if(!database)database=new Promise((resolve,reject)=>{
    const request=indexedDB.open('tailorstudio-assets',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('images');
    request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(new Error('No se pudo abrir la biblioteca local de imágenes.'));
  });
  return database;
}
export async function saveImage(file) {
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('Selecciona una imagen JPG, PNG o WebP.');
  if(file.size>15*1024*1024)throw new Error('La imagen supera el límite de 15 MB.');
  let bitmap;
  try { bitmap=await createImageBitmap(file);if(bitmap.width*bitmap.height>40000000)throw new Error(); }
  catch {bitmap?.close();throw new Error('No se puede utilizar esta imagen. Prueba otra de menos de 40 megapíxeles.');}
  const dimensions={width:bitmap.width,height:bitmap.height};bitmap.close();
  const id=crypto.randomUUID(),database=await db();
  await new Promise((resolve,reject)=>{const tx=database.transaction('images','readwrite');tx.objectStore('images').put(file,id);tx.oncomplete=resolve;tx.onerror=()=>reject(new Error('No se pudo guardar la imagen en el navegador.'));tx.onabort=()=>reject(new Error('El guardado de la imagen se canceló.'));});
  return {id,...dimensions};
}
export async function readImage(id) {
  const database=await db();return new Promise((resolve,reject)=>{const req=database.transaction('images').objectStore('images').get(id);req.onsuccess=()=>resolve(req.result || null);req.onerror=()=>reject(new Error('No se pudo recuperar la imagen.'));});
}
