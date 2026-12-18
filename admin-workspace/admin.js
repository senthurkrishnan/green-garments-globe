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
try{if(await guard())await refresh();}catch(e){msg(e.message||"Administrator access could not be verified.",true);}
