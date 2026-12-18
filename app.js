const units = [
 ['Kinematics','Scalars & Vectors','Scalar & Vector Quantities','Combining Vectors'],
 ['Force & Translational Dynamics','Systems & Center of Mass','Center of Mass','Forces & Free-Body Diagrams'],
 ['Work, Energy & Power','Work','Work and Energy','Conservation of Energy'],
 ['Linear Momentum','Linear Momentum & Impulse','Impulse','Conservation of Linear Momentum'],
 ['Torque & Rotational Dynamics','Torque','Torque','Rotational Inertia'],
 ['Energy & Momentum of Rotating Systems','Angular Momentum','Angular Momentum','Conservation of Angular Momentum'],
 ['Oscillations','Simple Harmonic Motion','Simple Harmonic Motion','Energy of Oscillators'],
 ['Fluids','Density & Pressure','Density and Pressure','Fluid Mechanics']
];
const notes = [
 ['A scalar has magnitude alone. A vector has both magnitude and direction.','For example, 10 m/s is a speed. A velocity of 10 m/s east also specifies direction.','Distance measures the length of a path. Displacement describes the change in position from start to finish.','Speed is the rate at which distance is traveled. Velocity is the rate of change of position.'],
 ['Add vectors by components. For perpendicular components, the magnitude follows the Pythagorean theorem.','Choose a positive direction before adding components.'],
 ['The center of mass is the mass-weighted average position of a system.','The net external force determines the acceleration of the center of mass.'],
 ['Work is the energy transferred by a force acting through a displacement.','The work done by the net force equals the change in kinetic energy.'],
 ['Impulse is the change in momentum. The area under a force–time graph gives impulse.','Total momentum remains constant when the net external impulse is zero.'],
 ['Torque measures the turning effect of a force about an axis.','Rotational inertia depends on how mass is distributed about the axis.'],
 ['Angular momentum of a rigid body rotating about a fixed axis is the product of rotational inertia and angular velocity.','Angular momentum is conserved when net external torque is zero.'],
 ['In simple harmonic motion, the restoring force is proportional to displacement and points toward equilibrium.','Energy alternates between kinetic and potential forms.'],
 ['Density is mass per unit volume. Pressure is normal force per unit area.','Buoyant force equals the weight of the displaced fluid.']
];
const entries = units.flatMap((u,i)=>[2,3].map((n,j)=>({title:u[n],unit:i,topic:u[1],id:i+'-'+j,paragraphs: i===0&&j===0 ? notes[0] : (i===0?notes[1]:notes[i+1])})));
const esc = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const app=document.querySelector('#app');
function index(){
 app.innerHTML='<div class="eyebrow">Revision notes</div><h1>AP Physics 1:<br>Algebra-Based</h1><p class="muted">Browse the units or search for a topic.</p><div class="filters"><label>Search notes<input id="search" placeholder="Search notes"></label><label>Unit<select id="unit"><option value="">All units</option>'+units.map((u,i)=>'<option value="'+i+'">'+(i+1)+'. '+esc(u[0])+'</option>').join('')+'</select></label></div><div id="results"></div>';
 document.querySelector('#search').addEventListener('input',render);
 document.querySelector('#unit').addEventListener('change',render);
 render();
}
function render(){
 const q=document.querySelector('#search').value.toLowerCase().trim(), v=document.querySelector('#unit').value;
 const filtered=entries.filter(n=>(v===''||n.unit===Number(v))&&[n.title,n.topic,units[n.unit][0],...n.paragraphs].join(' ').toLowerCase().includes(q));
 document.querySelector('#results').innerHTML='<small>'+filtered.length+' demo notes</small>'+units.map((u,i)=>{
 const list=filtered.filter(n=>n.unit===i); if(!list.length)return '';
 return '<section><h2>Unit '+(i+1)+' · '+esc(u[0])+'</h2><details '+(q||i===0?'open':'')+'><summary>'+esc(u[1])+' <span>'+list.length+' notes</span></summary><ul>'+list.map(n=>'<li><a href="#/note/'+n.id+'">'+esc(n.title)+'</a></li>').join('')+'</ul></details></section>';
 }).join('')+(!filtered.length?'<p>No matching notes.</p>':'');
}
function note(id){
 const n=entries.find(e=>e.id===id); if(!n){index();return}
 const special=id==='0-0';
 app.innerHTML='<p><a href="#/">← All revision notes</a></p><article><div class="eyebrow">AP Physics 1: Algebra-Based</div><div class="eyebrow">Revision notes</div><p class="muted">Unit '+(n.unit+1)+' · '+esc(n.topic)+'</p><h1>'+esc(n.title)+'</h1><div class="key"><span><b style="background:#38955c"></b>AP Physics 1 reference sheet</span><span><b style="background:#497bd3"></b>Key derived result</span></div>'+n.paragraphs.map((p,i)=>'<h3>'+(special?['Scalars and vectors','Examples of quantities','Distance and displacement','Speed and velocity'][i]:'Key concept '+(i+1))+'</h3><p>'+esc(p)+'</p>').join('')+(special?'<div class="figure"><svg viewBox="0 0 420 125" role="img" aria-label="Three arrows with lengths proportional to speeds"><g stroke="#2459ad" stroke-width="3" fill="#2459ad"><path d="M70 22 H155 M148 16 L155 22 L148 28 M70 60 H240 M233 54 L240 60 L233 66 M70 98 H325 M318 92 L325 98 L318 104"/></g><g fill="#192334" font-size="13"><text x="5" y="26">5 m/s</text><text x="5" y="64">10 m/s</text><text x="5" y="102">15 m/s</text></g></svg><small>Arrow lengths represent the relative magnitudes of the vectors.</small></div><div class="formula">vₓ = vₓ₀ + aₓt</div>':'')+'<div class="tip"><strong>Examiner Tips and Tricks</strong><br>'+(special?'Define your positive direction and use signs consistently when working in one dimension.':'Identify the system and relevant quantities before choosing an equation.')+'</div><p><small>Demonstration content · '+esc(n.topic)+'</small></p></article>';
}
function route(){const m=location.hash.match(/^#\/note\/(.+)$/);if(m)note(m[1]);else index();window.scrollTo(0,0)}
window.addEventListener('hashchange',route);route();
