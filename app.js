const examples=[
{id:1,cat:'Aprendizaje',tag:'APRENDIZAJE',title:'Encuentra cursos para desarrollar nuevas habilidades',desc:'Explora opciones de formación y recursos educativos para seguir aprendiendo.',place:'Recursos de aprendizaje',kind:'Oportunidad',symbol:'✳',visual:'APRENDE ALGO NUEVO'},
{id:2,cat:'Trabajo',tag:'TRABAJO',title:'Descubre caminos para tu próximo empleo',desc:'Conoce recursos para preparar tu hoja de vida y buscar nuevas oportunidades laborales.',place:'Orientación laboral',kind:'Guía',symbol:'↗',visual:'ABRE NUEVOS CAMINOS'},
{id:3,cat:'Servicios',tag:'SERVICIOS',title:'Conecta con personas que ofrecen sus talentos',desc:'Un espacio para descubrir profesionales, oficios y servicios de tu comunidad.',place:'Red de servicios',kind:'Comunidad',symbol:'⌘',visual:'TALENTO EN MOVIMIENTO'},
{id:4,cat:'Comunidad',tag:'COMUNIDAD',title:'Encuentra iniciativas que ayudan a tu comunidad',desc:'Acércate a proyectos, organizaciones y recursos con impacto local.',place:'Iniciativas comunitarias',kind:'Conexión',symbol:'♡',visual:'CRECER JUNTOS'},
{id:5,cat:'Aprendizaje',tag:'APRENDIZAJE',title:'Recursos para aprender tecnología desde cero',desc:'Materiales y rutas de aprendizaje para comenzar a explorar el mundo digital.',place:'Aprendizaje digital',kind:'Recursos',symbol:'⌘',visual:'EL CONOCIMIENTO CONECTA'},
{id:6,cat:'Servicios',tag:'SERVICIOS',title:'Comparte lo que sabes hacer',desc:'Presenta tus habilidades y ayuda a que otras personas conozcan tu trabajo.',place:'Talento local',kind:'Comunidad',symbol:'✦',visual:'TU TALENTO IMPORTA'}
];
let userPosts=JSON.parse(localStorage.getItem('puente-posts')||'[]');
let saved=JSON.parse(localStorage.getItem('puente-saved')||'[]');
let activeCat='Todas',savedOnly=false;
const grid=document.getElementById('listingGrid');
function allItems(){return [...userPosts,...examples]}
function render(){
 const q=document.getElementById('searchInput').value.trim().toLocaleLowerCase('es');
 const items=allItems().filter(x=>(activeCat==='Todas'||x.cat===activeCat)&&(!savedOnly||saved.includes(x.id))&&(!q||[x.title,x.desc,x.cat,x.place].join(' ').toLocaleLowerCase('es').includes(q)));
 grid.innerHTML=items.length?items.map(x=>`<article class="card" data-category="${escapeHtml(x.cat)}"><div class="card-visual"><span class="card-symbol">${x.symbol||'✳'}</span><span class="card-visual-note">${escapeHtml(x.visual||'COMUNIDAD PUENTE')}</span></div><div class="card-top"><span class="tag">${x.tag||x.cat.toUpperCase()}</span><button class="save ${saved.includes(x.id)?'saved':''}" data-save="${x.id}" aria-label="Guardar publicación">${saved.includes(x.id)?'♥':'♡'}</button></div><h3>${escapeHtml(x.title)}</h3><p>${escapeHtml(x.desc)}</p><div class="card-foot"><strong>${escapeHtml(x.place||'Comunidad PUENTE')}</strong><span>${escapeHtml(x.kind||'Publicación')}</span></div></article>`).join(''):'<div class="empty">No encontramos resultados con esos filtros.<br>Prueba otra búsqueda o publica lo que necesitas.</div>';
 grid.querySelectorAll('[data-save]').forEach(b=>b.addEventListener('click',()=>toggleSave(Number(b.dataset.save))));
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toggleSave(id){saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];localStorage.setItem('puente-saved',JSON.stringify(saved));render();toast(saved.includes(id)?'Guardado en tu lista.':'Quitado de guardados.')}
function toast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2300)}
function openModal(type='Necesidad'){document.getElementById('postType').value=type;document.getElementById('modalBackdrop').classList.add('open');document.getElementById('postTitle').focus()}
function closeModal(){document.getElementById('modalBackdrop').classList.remove('open')}
document.querySelectorAll('[data-cat]').forEach(b=>b.addEventListener('click',()=>{activeCat=b.dataset.cat;savedOnly=false;document.querySelectorAll('[data-cat]').forEach(x=>x.classList.toggle('active',x===b));document.getElementById('savedBtn').textContent='♡ Guardados';render()}));
document.getElementById('searchBtn').addEventListener('click',()=>{savedOnly=false;render()});
document.getElementById('searchInput').addEventListener('input',render);
document.getElementById('savedBtn').addEventListener('click',e=>{savedOnly=!savedOnly;e.currentTarget.textContent=savedOnly?'♥ Ver todo':'♡ Guardados';activeCat='Todas';document.querySelectorAll('[data-cat]').forEach(x=>x.classList.toggle('active',x.dataset.cat==='Todas'));render();document.getElementById('explorar').scrollIntoView({behavior:'smooth'})});
['publishTop','publishHero','publishBottom'].forEach(id=>document.getElementById(id).addEventListener('click',()=>openModal(id==='publishHero'?'Oferta':'Necesidad')));
document.getElementById('exploreBtn').addEventListener('click',()=>document.getElementById('explorar').scrollIntoView({behavior:'smooth'}));
document.getElementById('closeModal').addEventListener('click',closeModal);
document.getElementById('modalBackdrop').addEventListener('click',e=>{if(e.target.id==='modalBackdrop')closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
document.getElementById('needForm').addEventListener('submit',e=>{e.preventDefault();const item={id:Date.now(),cat:document.getElementById('postCategory').value,tag:document.getElementById('postType').value.toUpperCase(),title:document.getElementById('postTitle').value.trim(),desc:document.getElementById('postDescription').value.trim(),place:document.getElementById('postLocation').value.trim()||'Comunidad PUENTE',kind:document.getElementById('postType').value,symbol:'✳',visual:'PUBLICADO EN PUENTE'};userPosts.unshift(item);localStorage.setItem('puente-posts',JSON.stringify(userPosts));e.target.reset();closeModal();activeCat='Todas';savedOnly=false;document.getElementById('savedBtn').textContent='♡ Guardados';document.querySelectorAll('[data-cat]').forEach(x=>x.classList.toggle('active',x.dataset.cat==='Todas'));render();toast('Tu publicación quedó guardada en este dispositivo.');document.getElementById('explorar').scrollIntoView({behavior:'smooth'})});
document.getElementById('menuBtn').addEventListener('click',()=>document.getElementById('nav').classList.toggle('open'));
document.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',()=>document.getElementById('nav').classList.remove('open')));
const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target)}}),{threshold:.12});
document.querySelectorAll('.section-intro,.card,.step,.manifesto-copy,.final-cta').forEach(el=>{el.classList.add('reveal');revealObserver.observe(el)});
render();