const $ = (id) => document.getElementById(id);
$('wipe').addEventListener('input', e => $('compare').style.setProperty('--wipe', `${e.target.value}%`));
const modes = {rgb:['RGB appearance','Rendered urban appearance, with the textures, lighting and geometry of the synthetic environment.'],material:['Material labels','A colour-coded visualization of material annotations. Use the integer label arrays, rather than display colours, for training and evaluation.'],depth:['Depth visualization','A visualization of camera-to-surface depth. Use the raw depth arrays for numerical work; display intensity is not a physical distance scale.'],mesh:['Mesh identities','Colour-coded mesh identities link image regions to the underlying scene geometry. These colours are instance identifiers, not material classes.']};
let scene='louvre', mode='rgb';
function updateSample(){
  const name=scene==='louvre'?'Louvre':'Bryggen';
  $('sample').src=`assets/${scene}-${mode}.webp`;
  $('sample').alt=`${name} aligned ${modes[mode][0]} example`;
  $('sample-caption').textContent=`${name} · ${modes[mode][0]} · 640 × 480${scene==='bryggen'?' · camera 5, frame 0000':''}`;
  $('mode-title').textContent=modes[mode][0];$('mode-description').textContent=modes[mode][1];
  document.querySelectorAll('[data-scene]').forEach(b=>{const active=b.dataset.scene===scene;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
  document.querySelectorAll('[data-mode]').forEach(b=>{const active=b.dataset.mode===mode;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
}
document.querySelectorAll('[data-scene]').forEach(b=>b.addEventListener('click',()=>{scene=b.dataset.scene;updateSample();}));
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;updateSample();}));
document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText($(b.dataset.copy).textContent);b.textContent='Copied';}catch{b.textContent='Select the text above';}setTimeout(()=>b.textContent='Copy BibTeX',1800);}));
$('load-3d').addEventListener('click',async()=>{const b=$('load-3d');b.disabled=true;$('viewer-status').textContent='Loading Bryggen geometry…';try{const {startViewer}=await import('./ue-viewer.js');await startViewer();}catch(e){b.disabled=false;$('viewer-status').textContent='3D preview unavailable on this device. Download the GLB from the dataset to explore it locally.';console.error(e);}});
fetch('assets/geometry/metrics.json').then(r=>{if(!r.ok)throw Error('Metrics unavailable');return r.json();}).then(m=>{for(const [value,label] of [[m.triangle_count.toLocaleString('en-US'),'original triangles preserved'],[m.metadata_matched_materials.toLocaleString('en-US'),'materials linked to metadata'],[((m.download_bytes||m.preview_bytes)/1e6).toFixed(2)+' MB','compressed UE download']]){const el=document.createElement('div');const strong=document.createElement('strong');strong.textContent=value;const span=document.createElement('span');span.textContent=label;el.append(strong,span);$('geometry-stats').append(el);}}).catch(()=>{$('geometry-stats').textContent='See measurement details below for geometry statistics.';});
fetch('assets/paper-metrics.json').then(r=>{if(!r.ok)throw Error('Class metrics unavailable');return r.json();}).then(m=>{for(const c of [...m.segmentation.classes].sort((a,b)=>b.iou-a.iou)){const row=document.createElement('div');row.className='class-row';const label=document.createElement('span');label.textContent=c.material;const track=document.createElement('span');track.className='class-track';const bar=document.createElement('i');bar.style.width=`${c.iou*100}%`;track.append(bar);const value=document.createElement('span');value.textContent=(c.iou*100).toFixed(2)+'%';row.append(label,track,value);$('class-chart').append(row);}}).catch(()=>{$('class-chart').textContent='Class metrics are available in the source JSON.';});
// Visitors by country: put the Flag Counter handle ("s05/XXXX") in data-counter. Loads on the public site only.
(() => {
  const c = document.getElementById('counter');
  if (!c || !c.dataset.counter || (location.hostname !== 'dera8.github.io' && location.search !== '?counter')) return;
  const [host, id] = c.dataset.counter.split('/'), i = new Image();
  i.alt = 'Visitors by country, with flags'; i.loading = 'lazy';
  i.src = `https://${host}.flagcounter.com/count2/${id}/bg_FFFFFF/txt_111111/border_FFFFFF/columns_3/maxflags_12/viewers_3/labels_0/pageviews_0/flags_0/percent_0/`;
  c.replaceChildren(i);
})();
