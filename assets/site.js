const grid=document.getElementById("product-grid");
const departmentGrid=document.getElementById("department-grid");
let products=[],departments=[],filter="All",searchTerm="";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const legacyMap={"Infants & Babywear":"Infants","Men":"Men","Women":"Women","Kids":"Kids"};
function renderDepartments(){
  if(!departmentGrid)return;
  departmentGrid.innerHTML=departments.map(d=>`<button class="department-card" type="button" data-department="${esc(legacyMap[d.name]||d.name)}"><span class="department-eyebrow">GGG COLLECTION</span><strong>${esc(d.name)}</strong><span class="department-subcats">${d.subcategories.slice(0,4).map(esc).join(" · ")}</span><span class="department-explore">Explore range ↗</span></button>`).join("");
  departmentGrid.querySelectorAll("[data-department]").forEach(b=>b.addEventListener("click",()=>{
    const chosen=b.dataset.department;
    if(["Men","Women","Kids","Infants"].includes(chosen)){setFilter(chosen);document.getElementById("product-heading").textContent=chosen+" product samples";document.getElementById("product-grid").scrollIntoView({behavior:"smooth",block:"start"});}
    else {document.getElementById("product-heading").textContent=b.querySelector("strong").textContent+" — category preview";document.getElementById("product-grid").innerHTML='<div class="catalogue-empty"><strong>New collection area</strong><p>This department is being prepared. Contact GGG for product development and sourcing enquiries.</p><a href="#contact">Discuss this category ↗</a></div>';}
  }));
}
function setFilter(value){
  filter=value;
  document.querySelectorAll("#product-filters .filter").forEach(b=>b.classList.toggle("active",b.dataset.filter===value));
  renderProducts();
}
function renderProducts(){
  if(!grid)return;
  let rows=filter==="All"?products:products.filter(p=>p.category===filter);
  if(searchTerm)rows=rows.filter(p=>(p.name+" "+p.category+" "+(p.description||"")).toLowerCase().includes(searchTerm));
  grid.innerHTML=rows.map(p=>`<article class="product-card"><div class="product-image"><img loading="lazy" src="${esc(p.image)}" alt="${esc(p.name)}"></div><div class="product-meta"><h3>${esc(p.name)}</h3><span>${esc(p.category)}</span></div></article>`).join("")||'<div class="catalogue-empty"><strong>No matching samples found</strong><p>Try another search or contact GGG for this product category.</p><a href="#contact">Send an enquiry ↗</a></div>';
  const count=document.getElementById("catalogue-count");
  if(count)count.textContent=rows.length+" sample"+(rows.length===1?"":"s")+" shown";
  const allCount=document.getElementById("count-all");
  if(allCount)allCount.textContent="("+products.length+")";
}
fetch("data/catalogue.json").then(r=>{if(!r.ok)throw Error("Catalogue unavailable");return r.json();}).then(d=>{products=d.products||[];renderProducts();}).catch(()=>{grid.textContent="Our portfolio is being updated. Please contact us for product details.";});
fetch("data/product-categories.json").then(r=>{if(!r.ok)throw Error("Categories unavailable");return r.json();}).then(d=>{departments=d.departments||[];renderDepartments();}).catch(()=>{if(departmentGrid)departmentGrid.textContent="Product departments are being updated.";});
document.querySelectorAll("#product-filters .filter").forEach(b=>b.addEventListener("click",()=>setFilter(b.dataset.filter)));
const search=document.getElementById("product-search");
if(search)search.addEventListener("input",()=>{searchTerm=search.value.trim().toLowerCase();renderProducts();});
const toggle=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav");
toggle.addEventListener("click",()=>{const v=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(v));});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));
document.getElementById("year").textContent=new Date().getFullYear();
// Duplicate each brand sequence so the two ribbons loop without a visible gap.
document.querySelectorAll(".brand-track").forEach(track=>{
  if(track.dataset.loopReady==="true")return;
  Array.from(track.children).forEach(node=>track.appendChild(node.cloneNode(true)));
  track.dataset.loopReady="true";
});
