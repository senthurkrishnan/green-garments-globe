import { supabase } from "../assets/supabase-client.js";
const $ = id => document.getElementById(id);
const notice = $("notice");
const statuses = ["new","reviewing","quoted","in_progress","completed","closed"];
function msg(text,error=false){notice.textContent=text;notice.classList.toggle("error",error);notice.classList.add("show");}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function date(v){if(!v)return "—";const d=new Date(v);return Number.isNaN(d.getTime())?esc(v):d.toLocaleDateString();}
async function guard(){
 const {data:{session},error:e}=await supabase.auth.getSession();if(e)throw e;
 if(!session){location.replace("../portal/");return false;}
 const {data,error}=await supabase.rpc("is_ggg_admin");if(error)throw error;
 if(data!==true){await supabase.auth.signOut();location.replace("../portal/");return false;}return true;
}
async function enquiries(){
 $("enquiries").textContent="Loading enquiries…";
 const {data,error}=await supabase.from("product_enquiries").select("id,created_at,contact_name,company_name,email,phone,department,product_name,quantity,delivery_date,message,status,admin_notes").order("created_at",{ascending:false}).limit(200);
 if(error)throw error;const rows=data||[];
 $("enquiry-count").textContent=rows.length;$("new-count").textContent=rows.filter(x=>x.status==="new").length;
 if(!rows.length){$("enquiries").innerHTML='<div class="empty">No product enquiries have been received yet.</div>';return;}
 $("enquiries").innerHTML='<div class="table-wrap"><table><thead><tr><th>RECEIVED</th><th>BUYER / CONTACT</th><th>DEPARTMENT & PRODUCT</th><th>REQUIREMENT</th><th>STATUS</th><th>INTERNAL NOTES</th><th></th></tr></thead><tbody>'+rows.map(r=>'<tr data-id="'+esc(r.id)+'"><td>'+date(r.created_at)+'<br><span class="muted">#'+esc(r.id)+'</span></td><td><strong>'+esc(r.contact_name)+'</strong><br>'+esc(r.company_name||"—")+'<br><a href="mailto:'+esc(r.email)+'">'+esc(r.email)+'</a><br>'+esc(r.phone||"")+'</td><td>'+esc(r.department)+'<br><strong>'+esc(r.product_name||"Product not specified")+'</strong></td><td>'+(r.quantity?"Qty: "+esc(r.quantity)+"<br>":"")+(r.delivery_date?"Delivery: "+date(r.delivery_date)+"<br>":"")+esc(r.message||"—")+'</td><td><select class="status-select" aria-label="Enquiry status">'+statuses.map(s=>'<option value="'+s+'"'+(r.status===s?" selected":"")+'>'+s.replace("_"," ")+'</option>').join("")+'</select></td><td><input class="notes-input" maxlength="3000" aria-label="Internal notes" value="'+esc(r.admin_notes||"")+'" placeholder="Private note"></td><td><button class="save-btn" type="button">SAVE</button></td></tr>').join("")+'</tbody></table></div>';
 $("enquiries").querySelectorAll("tr[data-id]").forEach(tr=>tr.querySelector("button").addEventListener("click",async()=>{
  const b=tr.querySelector("button");b.disabled=true;
  try{const {error}=await supabase.from("product_enquiries").update({status:tr.querySelector("select").value,admin_notes:tr.querySelector("input").value.trim()||null}).eq("id",tr.dataset.id);if(error)throw error;msg("Enquiry #"+tr.dataset.id+" updated.");}
  catch(e){msg(e.message||"Unable to update enquiry.",true);}finally{b.disabled=false;}
 }));
}
async function buyers(){
 $("buyers").textContent="Loading buyer profiles…";
 const {data,error}=await supabase.from("buyer_profiles").select("id,created_at,contact_name,company_name,email,phone,country").order("created_at",{ascending:false}).limit(200);
 if(error)throw error;$("buyer-count").textContent=(data||[]).length;
 if(!data?.length){$("buyers").innerHTML='<div class="empty">No buyer profiles have been created yet.</div>';return;}
 $("buyers").innerHTML='<div class="profile-list">'+data.map(r=>'<div class="profile"><b>'+esc(r.contact_name||"Buyer contact")+'</b>'+esc(r.company_name||"Company not provided")+'<br>'+esc(r.email||"")+'<br>'+esc(r.phone||"")+'<br>'+esc(r.country||"")+'<br><span class="muted">Joined '+date(r.created_at)+'</span></div>').join("")+'</div>';
}
async function refresh(){try{await Promise.all([enquiries(),buyers()]);}catch(e){msg(e.message||"Could not load workspace data.",true);}}
$("refresh-enquiries").addEventListener("click",()=>enquiries().catch(e=>msg(e.message,true)));
$("refresh-buyers").addEventListener("click",()=>buyers().catch(e=>msg(e.message,true)));
$("sign-out").addEventListener("click",async()=>{const {error}=await supabase.auth.signOut();if(error)msg(error.message,true);else location.replace("../portal/");});
const photoCategories=["Men","Women","Kids","Infants","Denim","Woven","Home Textiles","Activewear","Innerwear","Knitted Garments"];
function photoOptions(selected){return photoCategories.map(c=>'<option value="'+esc(c)+'"'+(c===selected?" selected":"")+'">'+esc(c==="Infants"?"Infants & Babywear":c)+'</option>').join("");}
async function loadCataloguePhotos(){
  $("catalogue-photos").textContent="Loading uploaded photographs…";
  const {data,error}=await supabase.from("catalogue_products").select("id,name,category,image_url,storage_path,description,created_at").order("created_at",{ascending:false}).limit(500);
  if(error)throw error;
  if(!data?.length){$("catalogue-photos").innerHTML='<div class="empty">No photographs uploaded yet. Your new category-wise uploads will appear here.</div>';return;}
  $("catalogue-photos").innerHTML='<div class="photo-gallery">'+data.map(p=>'<article class="photo-item" data-photo-id="'+esc(p.id)+'"><img src="'+esc(p.image_url)+'" alt="'+esc(p.name)+'" loading="lazy"><input class="photo-name" maxlength="100" value="'+esc(p.name)+'" aria-label="Style name"><select class="photo-category" aria-label="Category">'+photoOptions(p.category)+'</select><input class="photo-description" maxlength="300" value="'+esc(p.description||"")+'" aria-label="Photo description" placeholder="Description (optional)"><button type="button" class="photo-save">SAVE CHANGES</button> <button type="button" class="photo-delete">DELETE</button></article>').join("")+'</div>';
  $("catalogue-photos").querySelectorAll(".photo-item").forEach(card=>{
    card.querySelector(".photo-save").addEventListener("click",async()=>{const b=card.querySelector(".photo-save");b.disabled=true;try{const {error}=await supabase.from("catalogue_products").update({name:card.querySelector(".photo-name").value.trim(),category:card.querySelector(".photo-category").value,description:card.querySelector(".photo-description").value.trim()||null}).eq("id",card.dataset.photoId);if(error)throw error;msg("Catalogue photo details updated.");}catch(e){msg(e.message||"Could not update photo.",true);}finally{b.disabled=false;}});
    card.querySelector(".photo-delete").addEventListener("click",async()=>{if(!confirm("Delete this photograph from the website catalogue?"))return;const b=card.querySelector(".photo-delete");b.disabled=true;try{const {error}=await supabase.from("catalogue_products").delete().eq("id",card.dataset.photoId);if(error)throw error;const path=data.find(x=>String(x.id)===card.dataset.photoId)?.storage_path;if(path){const removed=await supabase.storage.from("catalogue-photos").remove([path]);if(removed.error)console.warn("Photo record deleted; storage cleanup needs attention.",removed.error);}card.remove();if(!$("catalogue-photos").querySelector(".photo-item"))$("catalogue-photos").innerHTML='<div class="empty">No photographs uploaded yet.</div>';msg("Photograph removed from the catalogue.");}catch(e){msg(e.message||"Could not delete photograph.",true);b.disabled=false;}});
  });
}
$("refresh-catalogue").addEventListener("click",()=>loadCataloguePhotos().catch(e=>msg(e.message,true)));
$("photo-upload-form").addEventListener("submit",async event=>{
  event.preventDefault();const files=Array.from($("photo-files").files||[]);if(!files.length)return;
  if(files.some(f=>!["image/jpeg","image/png","image/webp"].includes(f.type)||f.size>10*1024*1024)){msg("Choose JPG, PNG or WebP photographs, each no larger than 10 MB.",true);return;}
  const button=$("upload-photos"),progress=$("upload-progress");button.disabled=true;progress.textContent="Preparing "+files.length+" photograph(s)…";
  const category=$("photo-category").value,baseName=$("photo-name").value.trim(),description=$("photo-description").value.trim();let done=0;
  try{for(let i=0;i<files.length;i++){const file=files[i],ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg",safe=(file.name.replace(/\.[^.]+$/,"").replace(/[^a-zA-Z0-9_-]+/g,"-").slice(0,55)||"style"),path=category.toLowerCase().replace(/[^a-z0-9]+/g,"-")+"/"+crypto.randomUUID()+"-"+safe+"."+ext;
    const upload=await supabase.storage.from("catalogue-photos").upload(path,file,{contentType:file.type,upsert:false,cacheControl:"31536000"});if(upload.error)throw upload.error;
    const url=supabase.storage.from("catalogue-photos").getPublicUrl(path).data.publicUrl;
    const name=baseName?(files.length===1?baseName:baseName+" "+(i+1)):file.name.replace(/\.[^.]+$/,"");
    const saved=await supabase.from("catalogue_products").insert({name,category,image_url:url,storage_path:path,description:description||null,featured:false});
    if(saved.error){await supabase.storage.from("catalogue-photos").remove([path]);throw saved.error;}done++;progress.textContent="Uploaded "+done+" of "+files.length+" photograph(s)…";
  }
  $("photo-upload-form").reset();await loadCataloguePhotos();progress.textContent=done+" photograph(s) uploaded successfully. They are now available in the website catalogue.";msg(done+" photograph(s) added to the catalogue.");
  }catch(e){progress.textContent="Uploaded "+done+" of "+files.length+". "+(e.message||"Upload failed.");msg(e.message||"Photograph upload failed.",true);}finally{button.disabled=false;}
});
try{if(await guard()){await refresh();await loadCataloguePhotos();}}catch(e){msg(e.message||"Administrator access could not be verified.",true);}
