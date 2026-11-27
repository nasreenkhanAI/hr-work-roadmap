const L={human:'Human-led',augment:'Augment',automate:'Automate',create:'Create'},K=Object.keys(L);
const get=p=>{try{return JSON.parse(localStorage.getItem('hrwm:'+p.slug))}catch(e){return null}};
const stateOf=p=>{const s=get(p);return p.tasks.map((t,i)=>({label:(s&&s[i]&&s[i].label)||t.label,weight:s&&s[i]?+s[i].weight:t.weight,hours:s&&s[i]?+s[i].hours:t.hours}))};
function calc(p,st){const n={},h={},w={};K.forEach(k=>n[k]=h[k]=w[k]=0);let H=0,W=0;
st.forEach(t=>{n[t.label]++;h[t.label]+=t.hours;w[t.label]+=t.weight;H+=t.hours;W+=t.weight});
const pct=(x,T)=>T?x/T*100:0,wl={};K.forEach(k=>wl[k]=(pct(h[k],H)+pct(w[k],W))/2);
return{n,h,wl,H,count:st.length}}
const bar=(k,v,l)=>`<div class="row"><span>${l||L[k]}</span><div class="bar"><i class="${k}" style="width:${v}%"></i></div><span>${Math.round(v)}%</span></div>`;
function process(){const p=PROCESSES.find(x=>x.slug===SLUG);if(!p)return;let st=stateOf(p);
const tb=document.querySelector('#tasks tbody');
tb.innerHTML=p.tasks.map((t,i)=>`<tr><td>${t.name}</td><td><select data-i="${i}" data-f="label" aria-label="Label for ${t.name}">${K.map(k=>`<option value="${k}"${st[i].label===k?' selected':''}>${L[k]}</option>`).join('')}</select></td><td><input type="number" min="0" data-i="${i}" data-f="weight" value="${st[i].weight}"></td><td><input type="number" min="0" data-i="${i}" data-f="hours" value="${st[i].hours}"></td></tr>`).join('');
const draw=()=>{const r=calc(p,st),m=st.filter((t,i)=>t.label===p.tasks[i].label).length;
document.getElementById('result').innerHTML=`<p>Where your time goes:</p>`+K.map(k=>bar(k,r.wl[k])).join('')+`<p>${r.H} hours a month across ${r.count} tasks. ${Math.round(100-r.wl.human)}% of the workload has AI involved. Your picks match our starting guess on ${m} of ${r.count} tasks.</p>`};
tb.addEventListener('input',e=>{const d=e.target.dataset;if(!d.f)return;st[+d.i][d.f]=d.f==='label'?e.target.value:+e.target.value||0;try{localStorage.setItem('hrwm:'+p.slug,JSON.stringify(st))}catch(x){}draw()});draw()}
function glance(){const el=document.getElementById('glance');if(!el)return;let TH=0,AI=0;
const rows=PROCESSES.map(p=>{const r=calc(p,stateOf(p)),ai=100-r.wl.human;TH+=r.H;AI+=r.H*ai/100;return`<h2>${p.title}</h2>`+bar('augment',ai,'AI involved')});
el.innerHTML=`<p><b>${TH?Math.round(AI/TH*100):0}%</b> of ${TH} monthly hours across all processes has AI helping.</p>`+rows.join('')}
process();glance();
