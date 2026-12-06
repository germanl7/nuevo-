const demoServices=[
{id:"d1",category:"Diseño",title:"Diseño gráfico para tu marca",description:"Identidad visual, piezas para redes y materiales para presentar tu negocio con claridad.",provider:"Perfil de ejemplo",initials:"DG",location:"Servicio remoto",price:"Consultar tarifa",image:"https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=900&q=85",tag:"DISEÑO Y CREATIVIDAD"},
{id:"d2",category:"Tecnología",title:"Creación de páginas web",description:"Sitios web sencillos para emprendimientos, profesionales y pequeños negocios.",provider:"Perfil de ejemplo",initials:"TW",location:"Servicio remoto",price:"Desde $ —",image:"https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=85",tag:"TECNOLOGÍA"},
{id:"d3",category:"Reparaciones",title:"Mantenimiento y reparaciones del hogar",description:"Apoyo para solucionar arreglos cotidianos y mantener tus espacios en buen estado.",provider:"Perfil de ejemplo",initials:"MR",location:"Servicio local",price:"A convenir",image:"https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=85",tag:"HOGAR Y REPARACIONES"},
{id:"d4",category:"Clases",title:"Tutorías y acompañamiento escolar",description:"Refuerzo en diferentes materias y apoyo para desarrollar hábitos de estudio.",provider:"Perfil de ejemplo",initials:"TA",location:"Presencial o remoto",price:"Consultar tarifa",image:"https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=85",tag:"CLASES Y APRENDIZAJE"},
{id:"d5",category:"Bienestar",title:"Acompañamiento y cuidado personal",description:"Servicios de apoyo y acompañamiento cotidiano, según las necesidades de cada persona.",provider:"Perfil de ejemplo",initials:"BC",location:"Servicio local",price:"Consultar tarifa",image:"https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=85",tag:"BIENESTAR Y CUIDADO"},
{id:"d6",category:"Negocios",title:"Orientación para pequeños negocios",description:"Organización, atención al cliente y apoyo para ordenar las tareas de tu emprendimiento.",provider:"Perfil de ejemplo",initials:"ON",location:"Servicio remoto",price:"A convenir",image:"https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=85",tag:"NEGOCIOS Y ASESORÍA"}
];
const readStore=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
let userServices=readStore("puente-services",[]);
let saved=readStore("puente-saved",[]);
let activeFilter="Todos",savedOnly=false;
const grid=document.getElementById("serviceGrid");
const searchInput=document.getElementById("searchInput");
const escapeHTML=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const allServices=()=>[...userServices,...demoServices];
function renderServices(){
 const query=searchInput.value.trim().toLocaleLowerCase("es");
 const visible=allServices().filter(item=>(activeFilter==="Todos"||item.category===activeFilter)&&(!savedOnly||saved.includes(item.id))&&(!query||[item.title,item.description,item.category,item.provider,item.location].join(" ").toLocaleLowerCase("es").includes(query)));
 document.getElementById("resultsCount").textContent=visible.length+" RESULTADO"+(visible.length===1?"":"S");
 grid.innerHTML=visible.length?visible.map(item=>{
 const isDemo=String(item.id).startsWith("d");
 return `<article class="service-card">
 <div class="service-cover"><img src="${escapeHTML(item.image||"https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80")}" alt="" loading="lazy"><span class="cover-tag">${escapeHTML(item.category.toUpperCase())}</span><button class="save-service ${saved.includes(item.id)?"saved":""}" data-save="${escapeHTML(item.id)}" type="button" aria-label="${saved.includes(item.id)?"Quitar de guardados":"Guardar servicio"}" aria-pressed="${saved.includes(item.id)}">${saved.includes(item.id)?"♥":"♡"}</button></div>
 <div class="service-info"><div class="provider-row"><span class="provider-avatar">${escapeHTML(item.initials||"PU")}</span><span class="provider-name">${escapeHTML(item.provider||"Comunidad PUENTE")}</span><span class="sample-label">${isDemo?"EJEMPLO":"COMUNIDAD"}</span></div><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.description)}</p><div class="service-meta"><span>⌖ ${escapeHTML(item.location||"Ubicación por confirmar")}</span><strong>${escapeHTML(item.price||"Consultar")}</strong></div></div>
 <div class="service-card-footer"><button type="button" data-detail="${escapeHTML(item.id)}">Ver información <span>↗</span></button><span class="sample-label">${isDemo?"DEMO":"PUBLICADO"}</span></div></article>`;
 }).join(""):'<div class="empty-state">No encontramos servicios con esa búsqueda.<br>Prueba otra categoría o publica lo que ofreces.</div>';
 grid.querySelectorAll("[data-save]").forEach(button=>button.addEventListener("click",()=>toggleSave(button.dataset.save)));
 grid.querySelectorAll("[data-detail]").forEach(button=>button.addEventListener("click",()=>showDetails(button.dataset.detail)));
}
function toggleSave(id){saved=saved.includes(id)?saved.filter(value=>value!==id):[...saved,id];localStorage.setItem("puente-saved",JSON.stringify(saved));renderServices();showToast(saved.includes(id)?"Servicio guardado.":"Quitado de guardados.");}
function showToast(message){const toast=document.getElementById("toast");toast.textContent=message;toast.classList.add("show");window.clearTimeout(showToast.timer);showToast.timer=window.setTimeout(()=>toast.classList.remove("show"),2600);}
function setFilter(category){activeFilter=category;savedOnly=false;document.querySelectorAll("[data-filter]").forEach(button=>button.classList.toggle("active",button.dataset.filter===category));searchInput.value="";document.getElementById("savedBtn").innerHTML='♡ <span>Guardados</span>';renderServices();document.getElementById("servicios").scrollIntoView({behavior:"smooth"});}
function openPublish(){const layer=document.getElementById("modalLayer");layer.classList.add("open");layer.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";window.setTimeout(()=>document.getElementById("providerName").focus(),80);}
function closePublish(){const layer=document.getElementById("modalLayer");layer.classList.remove("open");layer.setAttribute("aria-hidden","true");document.body.style.overflow="";}
function showDetails(id){const item=allServices().find(service=>String(service.id)===String(id));if(!item)return;const demo=String(item.id).startsWith("d");document.getElementById("detailContent").innerHTML=`<span class="detail-category">${escapeHTML(item.category.toUpperCase())}</span><h2 id="detailTitle">${escapeHTML(item.title)}</h2><div class="detail-provider">Ofrecido por: ${escapeHTML(item.provider||"Comunidad PUENTE")}</div><p class="detail-description">${escapeHTML(item.description)}</p><div class="detail-data"><span>⌖ ${escapeHTML(item.location||"Ubicación por confirmar")}</span><span class="detail-price">${escapeHTML(item.price||"Consultar tarifa")}</span></div><span class="detail-badge">${demo?"FICHA DE DEMOSTRACIÓN":"PUBLICACIÓN GUARDADA EN ESTE DISPOSITIVO"}</span><p class="detail-description">${demo?"Este es un ejemplo visual. Todavía no representa a un proveedor real ni permite contactar a una persona.":"Esta publicación aún está guardada solo en este navegador. La conexión pública y el contacto se habilitarán cuando PUENTE tenga un sistema compartido."}</p>`;const layer=document.getElementById("detailLayer");layer.classList.add("open");layer.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";}
function closeDetails(){const layer=document.getElementById("detailLayer");layer.classList.remove("open");layer.setAttribute("aria-hidden","true");document.body.style.overflow="";}
document.querySelectorAll("[data-filter]").forEach(button=>button.addEventListener("click",()=>setFilter(button.dataset.filter)));
document.querySelectorAll("[data-category]").forEach(button=>button.addEventListener("click",()=>setFilter(button.dataset.category)));
document.querySelectorAll("[data-quick]").forEach(button=>button.addEventListener("click",()=>{searchInput.value=button.dataset.quick;activeFilter="Todos";document.querySelectorAll("[data-filter]").forEach(x=>x.classList.toggle("active",x.dataset.filter==="Todos"));renderServices();document.getElementById("servicios").scrollIntoView({behavior:"smooth"});}));
document.getElementById("searchBtn").addEventListener("click",()=>{activeFilter="Todos";document.querySelectorAll("[data-filter]").forEach(x=>x.classList.toggle("active",x.dataset.filter==="Todos"));renderServices();document.getElementById("servicios").scrollIntoView({behavior:"smooth"});});
searchInput.addEventListener("input",renderServices);
document.getElementById("showAllBtn").addEventListener("click",()=>setFilter("Todos"));
document.getElementById("savedBtn").addEventListener("click",()=>{savedOnly=!savedOnly;activeFilter="Todos";document.querySelectorAll("[data-filter]").forEach(x=>x.classList.toggle("active",x.dataset.filter==="Todos"));document.getElementById("savedBtn").innerHTML=savedOnly?'♥ <span>Ver todos</span>':'♡ <span>Guardados</span>';renderServices();document.getElementById("servicios").scrollIntoView({behavior:"smooth"});});
["publishTop","publishHero","publishBottom","publishFinal"].forEach(id=>document.getElementById(id).addEventListener("click",openPublish));
document.getElementById("closeModal").addEventListener("click",closePublish);
document.getElementById("modalLayer").addEventListener("click",event=>{if(event.target.id==="modalLayer")closePublish();});
document.getElementById("closeDetail").addEventListener("click",closeDetails);
document.getElementById("detailLayer").addEventListener("click",event=>{if(event.target.id==="detailLayer")closeDetails();});
document.addEventListener("keydown",event=>{
 if(event.key==="Escape"){
  closePublish();
  closeDetails();
  mainNav.classList.remove("open");
  menuButton.setAttribute("aria-expanded","false");
  menuButton.setAttribute("aria-label","Abrir menú");
 }
});
document.getElementById("serviceForm").addEventListener("submit",event=>{
 event.preventDefault();
 const item={id:"u"+Date.now(),category:document.getElementById("serviceCategory").value,title:document.getElementById("serviceTitle").value.trim(),description:document.getElementById("serviceDescription").value.trim(),provider:document.getElementById("providerName").value.trim(),initials:document.getElementById("providerName").value.trim().split(/\s+/).slice(0,2).map(part=>part[0]).join("").toUpperCase(),location:document.getElementById("serviceLocation").value.trim(),price:document.getElementById("servicePrice").value.trim()||"Consultar tarifa",contact:document.getElementById("serviceContact").value.trim(),image:"https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80"};
 userServices.unshift(item);localStorage.setItem("puente-services",JSON.stringify(userServices));event.target.reset();closePublish();activeFilter="Todos";savedOnly=false;searchInput.value="";document.querySelectorAll("[data-filter]").forEach(x=>x.classList.toggle("active",x.dataset.filter==="Todos"));document.getElementById("savedBtn").innerHTML='♡ <span>Guardados</span>';renderServices();showToast("Tu publicación se guardó en este navegador.");document.getElementById("servicios").scrollIntoView({behavior:"smooth"});
});
const menuButton=document.getElementById("menuBtn");
const mainNav=document.getElementById("mainNav");
menuButton.setAttribute("aria-expanded","false");
menuButton.addEventListener("click",()=>{
 const isOpen=mainNav.classList.toggle("open");
 menuButton.setAttribute("aria-expanded",String(isOpen));
 menuButton.setAttribute("aria-label",isOpen?"Cerrar menú":"Abrir menú");
});

document.querySelectorAll("#mainNav a").forEach(link=>link.addEventListener("click",()=>{
 mainNav.classList.remove("open");
 menuButton.setAttribute("aria-expanded","false");
 menuButton.setAttribute("aria-label","Abrir menú");
}));
renderServices();