const grid=document.getElementById("product-grid");
const departmentGrid=document.getElementById("department-grid");
let products=[],departments=[],filter="All",searchTerm="";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const legacyMap={"Infants & Babywear":"Infants","Men":"Men","Women":"Women","Women & Ladies":"Women","Kids":"Kids","Hangers":"Hangers"};
const genericName=p=>{
  const name=String(p.name||"").trim();
  if(name && !/^(DSC|IMG|PXL|PHOTO|WHATSAPP|CAM|FB_IMG)[-_ ]?\d+/i.test(name))return name;
  const labels={Men:"Men's apparel",Women:"Women's apparel",Kids:"Kids' apparel",Infants:"Babywear"};
  const seq=String(p.id||"").match(/-(\d+)$/);
  return (labels[p.category]||"Apparel")+" sample"+(seq?" "+seq[1]:"");
};
function renderDepartments(){
  if(!departmentGrid)return;
  departmentGrid.innerHTML=departments.map(d=>`<button class="department-card" type="button" data-department="${esc(legacyMap[d.name]||d.name)}"><span class="department-eyebrow">GGG COLLECTION</span><strong>${esc(d.name)}</strong><span class="department-subcats">${d.subcategories.slice(0,5).map(esc).join(" · ")}</span><span class="department-explore">${["Men","Women","Kids","Infants & Babywear","Hangers"].includes(d.name)?"View available samples ↗":"Explore category scope ↗"}</span></button>`).join("");
  departmentGrid.querySelectorAll("[data-department]").forEach(b=>b.addEventListener("click",()=>{
    const chosen=b.dataset.department;
    if(["Men","Women","Kids","Infants","Hangers"].includes(chosen)){setFilter(chosen);document.getElementById("product-heading").textContent=chosen+" product samples";document.getElementById("product-grid").scrollIntoView({behavior:"smooth",block:"start"});}
    else if(chosen==="Knitted Garments"){
      document.getElementById("knit-costing")?.scrollIntoView({behavior:"smooth",block:"start"});
    }
    else if(chosen==="Woven"||chosen==="Home Textiles"){
      document.getElementById(chosen==="Woven"?"woven-costing":"home-textile-costing")?.scrollIntoView({behavior:"smooth",block:"start"});
    }
    else {
      const department=b.querySelector("strong").textContent;
      const select=document.querySelector('#ggg-enquiry-form select[name="department"]');
      const optionMap={"Denim":"Denim","Woven":"Woven","Home Textiles":"Home Textiles","Activewear":"Activewear","Innerwear":"Innerwear"};
      if(select&&optionMap[department])select.value=optionMap[department];
      const product=document.getElementById("enquiry-product-name");
      if(product)product.value=department+" product enquiry";
      const message=document.querySelector('#ggg-enquiry-form textarea[name="message"]');
      if(message&&!message.value)message.value="Please contact me regarding your "+department+" product range and development capabilities.";
      document.getElementById("contact").scrollIntoView({behavior:"smooth",block:"start"});
    }
  }));
}
function setFilter(value){
  filter=value;
  document.querySelectorAll("#product-filters .filter").forEach(b=>b.classList.toggle("active",b.dataset.filter===value));
  renderProducts();
}
function openPreview(p){
  const dialog=document.getElementById("product-preview");
  if(!dialog)return;
  const title=genericName(p),code=String(p.id||"").toUpperCase(),editorial=String(p.visualType||"")==="editorial-reference"||/^https?:/.test(String(p.image||""));
  document.getElementById("preview-image").src=p.image;
  document.getElementById("preview-image").alt=title;
  document.getElementById("preview-title").textContent=title;
  document.getElementById("preview-code").textContent="Style reference: "+code+" · "+p.category+(editorial?" · Editorial reference":"");
  const previewDescription=document.getElementById("preview-description");
  if(previewDescription)previewDescription.textContent=editorial?"Illustrative editorial photograph for design direction only. This is not a confirmed GGG product or production sample; specifications and availability are confirmed individually during enquiry.":"A sample from the supplied GGG portfolio. Product specifications are confirmed individually during enquiry and development.";
  document.getElementById("preview-enquiry").href="#contact";document.getElementById("preview-enquiry").dataset.productName=title+" ("+code+")";
  if(typeof dialog.showModal==="function")dialog.showModal();
}
function renderProducts(){
  if(!grid)return;
  let rows=filter==="All"?products:products.filter(p=>filter==="Women"?["Women","Women & Ladies"].includes(p.category):p.category===filter);
  if(searchTerm)rows=rows.filter(p=>(genericName(p)+" "+p.id+" "+p.category+" "+(p.description||"")).toLowerCase().includes(searchTerm));
  grid.innerHTML=rows.map((p,i)=>`<article class="product-card"><button class="product-open" type="button" data-product-index="${products.indexOf(p)}" aria-label="View ${esc(genericName(p))}, style ${esc(p.id)}"><div class="product-image"><img loading="lazy" src="${esc(p.image)}" alt="${esc(genericName(p))}"></div><div class="product-meta"><h3>${esc(genericName(p))}</h3><span>${esc(p.category)}</span>${String(p.visualType||"")==="editorial-reference"||/^https?:/.test(String(p.image||""))?'<small class="editorial-tag">EDITORIAL REFERENCE</small>':""}</div><small class="product-style-code">STYLE REF. ${esc(String(p.id||"").toUpperCase())}</small></button></article>`).join("")||'<div class="catalogue-empty"><strong>No matching samples found</strong><p>Try another search or contact GGG for this product category.</p><a href="#contact">Send an enquiry ↗</a></div>';
  grid.querySelectorAll("[data-product-index]").forEach(button=>button.addEventListener("click",()=>openPreview(products[Number(button.dataset.productIndex)])));
  const count=document.getElementById("catalogue-count");
  if(count)count.textContent=rows.length+" sample"+(rows.length===1?"":"s")+" shown";
  const allCount=document.getElementById("count-all");
  if(allCount)allCount.textContent="("+products.length+")";
}
async function loadCatalogue(){
  let base=[];
  try{const response=await fetch("data/catalogue.json");if(!response.ok)throw Error("Catalogue unavailable");const d=await response.json();base=d.products||[];}catch(error){console.warn("Static catalogue unavailable",error);}
  // Render the committed catalogue immediately; it must not depend on the Supabase CDN.
  products=base;
  renderProducts();
  // Load optional admin uploads separately so a Supabase/CDN issue cannot hide static photos.
  try{const {supabase}=await import("./supabase-client.js");const {data,error}=await supabase.from("catalogue_products").select("id,name,category,image_url,description,featured").order("created_at",{ascending:false});if(error)throw error;const uploaded=(data||[]).map(p=>({id:"uploaded-"+p.id,name:p.name,category:p.category,image:p.image_url,description:p.description||"",featured:!!p.featured,uploaded:true}));products=[...uploaded,...base];renderProducts();}
  catch(error){console.info("Using the static catalogue until the photo library is available.",error);}
}
loadCatalogue();
fetch("data/product-categories.json").then(r=>{if(!r.ok)throw Error("Categories unavailable");return r.json();}).then(d=>{departments=d.departments||[];renderDepartments();}).catch(()=>{if(departmentGrid)departmentGrid.textContent="Product departments are being updated.";});
document.querySelectorAll("#product-filters .filter").forEach(b=>b.addEventListener("click",()=>setFilter(b.dataset.filter)));
const search=document.getElementById("product-search");
if(search)search.addEventListener("input",()=>{searchTerm=search.value.trim().toLowerCase();renderProducts();});
const toggle=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav");
if(toggle&&nav){toggle.addEventListener("click",()=>{const v=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(v));});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");toggle.setAttribute("aria-expanded","false");}));}
const preview=document.getElementById("product-preview");
if(preview){preview.querySelector(".preview-close").addEventListener("click",()=>preview.close());preview.addEventListener("click",e=>{if(e.target===preview)preview.close();});preview.addEventListener("close",()=>{document.getElementById("preview-image").removeAttribute("src");});}
const year=document.getElementById("year");if(year)year.textContent=new Date().getFullYear();
document.querySelectorAll(".brand-track").forEach(track=>{if(track.dataset.loopReady==="true")return;Array.from(track.children).forEach(node=>track.appendChild(node.cloneNode(true)));track.dataset.loopReady="true";});

// Keep the product catalogue out of the initial homepage view until a visitor opens Catalogue.
const catalogueSection=document.getElementById("collections");
const catalogueLinks=document.querySelectorAll('a[href="#collections"], [data-open-catalogue]');
if(catalogueSection){
  catalogueLinks.forEach(link=>link.addEventListener("click",event=>{
    event.preventDefault();
    catalogueSection.hidden=false;
    history.replaceState(null,"","#collections");
    catalogueSection.scrollIntoView({behavior:"smooth",block:"start"});
  }));
  if(location.hash==="#collections"){
    catalogueSection.hidden=false;
    requestAnimationFrame(()=>catalogueSection.scrollIntoView({block:"start"}));
  }
}

/* Design Studio enquiry hand-off */
document.querySelectorAll(".design-studio-cta").forEach(button=>button.addEventListener("click",()=>{
  const form=document.getElementById("ggg-enquiry-form");
  const department=form?.querySelector('[name="department"]');
  const message=form?.querySelector('[name="message"]');
  if(department)department.value="Design & Product Development";
  if(message&&!message.value)message.value="I would like GGG's support with design and product development. Please contact me to discuss my brief, references and required deliverables.";
  document.getElementById("contact")?.scrollIntoView({behavior:"smooth",block:"start"});
}));
