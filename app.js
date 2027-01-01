const $=id=>document.getElementById(id)
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const icon=(k,w=17,fill=false)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="${fill?'currentColor':'none'}" aria-hidden="true">${icons[k]}</svg>`
const btn=(k,title,fn,cls='icon')=>`<button class="${cls}" title="${title}" aria-label="${title}" onclick="${fn}">${icon(k,18,cls.includes('chosen'))}</button>`
const sample={title:'Frontend Engineer',location:'Hyderabad, India',type:'Full-time',company:'Orbit Labs',contact:'careers@orbit.example',jd:'Build fast, accessible web applications for our analytics platform. Work with product designers to ship responsive interfaces and improve performance. Own component testing and integrate REST APIs.',skills:['React','TypeScript','Next.js','CSS','JavaScript','Testing','Accessibility','REST APIs','HTML','Git']}
const data=[
['Ananya Rao','Senior Frontend Developer','Built an analytics dashboard using React, TypeScript and Next.js.\nIntegrated REST APIs and implemented accessibility checks with WCAG.\nCreated a CSS component library and automated unit tests with Jest.\nSkills: JavaScript, HTML, Git.'],
['Arjun Mehta','Frontend Engineer','Developed a React and TypeScript checkout using Next.js.\nDesigned CSS layouts in HTML and JavaScript.\nIntegrated REST APIs and automated testing using Cypress.\nTools: Git.'],
['Maya Chen','UI Engineer','Built a React design system using TypeScript, CSS and HTML.\nLed accessibility reviews and implemented unit tests.\nSkills: JavaScript, Next.js, Git.'],
['Kabir Shah','React Developer','Created a React dashboard using TypeScript and Next.js.\nIntegrated REST APIs and developed JavaScript charts.\nTools: CSS, HTML, Git.'],
['Sarah Kim','Frontend Developer','Developed a React website using TypeScript and JavaScript.\nImplemented Jest testing and WCAG improvements.\nSkills: CSS, HTML.'],
['Rohan Patel','Full Stack Developer','Built a React app and deployed REST APIs.\nSkills: TypeScript, JavaScript, Git, Next.js, CSS.'],
['Nina Das','Web Developer','Created HTML and CSS pages using JavaScript.\nSkills: React, Git, Jest.'],
['Aman Joshi','Software Engineer','Implemented REST APIs with Java and SQL.\nSkills: Git, React, TypeScript, JavaScript.'],
['Olivia Park','UX Developer','Designed CSS layouts with HTML and JavaScript.\nConducted accessibility research.'],
['Dev Kumar','Backend Engineer','Created REST APIs with Python and SQL.\nSkills: Git, Testing.'],
['Aisha Khan','Product Designer','Designed Figma prototypes and conducted accessibility audits.\nTools: CSS.'],
['Neil Roy','Data Analyst','Automated SQL workflows in Python.\nTools: Git, Tableau.']]
let role,people,demo,page=0,filter=0,query='',sort='name',seq=0,draft='',timer
function reset(){
 role=structuredClone(sample);demo=true
 people=data.map(([name,job,body],i)=>({id:++seq,name,job,text:name+'\n'+job+'\n'+body,saved:[0,3,6].includes(i),seen:[2,5,8].includes(i)}))
 recalc();home()
}
function recalc(){people.forEach(p=>Object.assign(p,assess(p.text,role.skills)));draft=''}
function home(index=0){page=index;filter=0;query='';draw()}
function notify(s){clearTimeout(timer);$('toast').textContent=s;timer=setTimeout(()=>$('toast').textContent='',3200)}
function wave(){return '<svg class="wave" viewBox="0 0 760 170" preserveAspectRatio="none" aria-hidden="true">'+Array.from({length:56},(_,i)=>`<path d="M0 ${130+i*1.3} C180 ${220-i*2}, 224 ${-100+i*5}, 414 ${85+i*1.55} S650 ${125-i*4.7}, 790 ${-50+i*3.8}" stroke="#ff6925" stroke-opacity="${.28+i*.009}" stroke-width=".95" fill="none"/>`).join('')+'</svg>'}
function draw(){
 $('nav').innerHTML=['Candidates','Shortlist','Job studio'].map((n,i)=>`<button class="${page===i?'on':''}" onclick="home(${i})">${icon(['Users','Bookmark','BriefcaseBusiness'][i])}${n}</button>`).join('')
 $('app').innerHTML=`<section class="banner">${wave()}<div class="row eyebrow">Active role ${demo?'<span class="sample">Sample data</span>':''}</div>
 <div class="row title"><h1>${esc(role.title)}</h1>${btn('Pencil','Edit role','editor()')}</div>
 <div class="meta">${[['BriefcaseBusiness',role.company],['MapPin',role.location],['Clock3',role.type]].filter(a=>a[1]).map(([k,v])=>'<span>'+icon(k,16)+esc(v)+'</span>').join('')}</div></section>
 ${page===2?studio():pipeline()}`
 if(page!==2)rows()
}
const pool=()=>people.filter(p=>page!==1||p.saved)
function pipeline(){
 let ps=pool()
 return `<div class="row bar"><h2>${page?'Shortlist':'Candidates'}</h2><span class="count">${ps.length}</span><div class="grow"></div><button onclick="editor(true)">${icon('Plus')}New role</button><button class="primary" onclick="upload()">${icon('Upload')}Upload resumes</button></div>
 <section class="card"><div class="row tools"><div class="tabs">${['All','New','Reviewed'].map((s,i)=>`<button class="${filter===i?'on':''}" onclick="filter=${i};draw()">${s} <small>${ps.filter(p=>!i||(i===1?!p.seen&&!p.saved:p.seen||p.saved)).length}</small></button>`).join('')}</div><div class="grow"></div>
 <div class="search">${icon('Search')}<input placeholder="Search names or skills" aria-label="Search" value="${esc(query)}" oninput="query=this.value;rows()"></div>
 <div class="select"><select aria-label="Sort by" onchange="sort=this.value;rows()"><option value="match" ${sort==='match'?'selected':''}>Criteria coverage</option><option value="name" ${sort==='name'?'selected':''}>Name A–Z</option><option value="recent" ${sort==='recent'?'selected':''}>Newest</option></select>${icon('ChevronDown',16)}</div>
 <button style="padding:0;width:40px" title="Export visible results to CSV" aria-label="Export CSV" onclick="exportCSV()">${icon('Download')}</button></div>
 <div class="scroll"><table><thead><tr><th>Candidate</th><th>Criteria coverage <button class="flat" style="display:inline-flex;height:16px;vertical-align:middle" onclick="helpMe()" title="How matching works">${icon('CircleHelp',14)}</button></th><th>Matched skills</th><th>Status</th><th></th></tr></thead><tbody id="results"></tbody></table></div><div class="row foot muted"><span id="shown"></span><div class="grow"></div>${icon('ShieldCheck',15)}Processed in this tab · Export before closing</div></section>`
}
function visible(){
 return pool().filter(p=>(!filter||(filter===1?!p.seen&&!p.saved:p.seen||p.saved))&&(p.name+' '+p.text+' '+p.hits.map(h=>h.skill).join(' ')).toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>sort==='name'?a.name.localeCompare(b.name):sort==='recent'?b.id-a.id:b.score-a.score||a.name.localeCompare(b.name))
}
function avatar(p){
 let [bg,c]=['eae4ff 6440af','d9f2ec 167566','ffe6d6 ad5022','deebff 335fb2','fbe1ee a33d70','fcf0c9 90661f'][(p.id-1)%6].split(' ')
 return `<span class="avatar" style="background:#${bg};color:#${c}">${esc(p.name.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase())}</span>`
}
function ring(p){return `<div class="row"><svg width="25" height="25" viewBox="0 0 28 28"><circle cx="14" cy="14" r="11" fill="none" stroke="#e9edf1" stroke-width="3.5"/><circle cx="14" cy="14" r="11" pathLength="100" transform="rotate(-90 14 14)" fill="none" stroke="#64748b" stroke-width="3.5" stroke-dasharray="${p.score} 100" stroke-linecap="round"/></svg><b>${p.score}%</b></div>`}
function rows(){
 const ps=visible()
 $('shown').textContent='Showing '+ps.length+' of '+pool().length+' candidates'
 $('results').innerHTML=ps.map(p=>`<tr data-id="${p.id}" onclick="detail(${p.id})"><td><div class="row name">${avatar(p)}<div><b>${esc(p.name.slice(0,28))}</b><br><small>${esc(p.job.slice(0,34))}</small></div></div></td><td>${ring(p)}</td>
 <td>${p.hits.slice(0,3).map(h=>'<span class="chip">'+esc(h.skill.slice(0,23))+'</span>').join('')||'—'}${p.hits.length>3?'<span class="muted"> +'+(p.hits.length-3)+'</span>':''}</td>
 <td><span class="chip state ${p.saved?'saved':p.seen?'review':'new'}">${p.saved?'Shortlisted':p.seen?'Reviewed':'New'}</span></td>
 <td><div class="row" style="justify-content:end">${btn('Bookmark',p.saved?'Remove from shortlist':'Shortlist','event.stopPropagation();toggle('+p.id+')',p.saved?'icon chosen':'icon')}${btn('ChevronRight','Open resume','event.stopPropagation();detail('+p.id+')')}</div></td></tr>`).join('')||'<tr><td class="empty" colspan="5">'+(page&&!pool().length?'Bookmark a candidate to shortlist them.':!people.length?'Upload resumes to begin.':'No matches. Try another search or filter.')+'</td></tr>'
}
function popup(title,html){
 $('modal').innerHTML=`<div class="row"><h2 class="grow" style="overflow-wrap:anywhere">${esc(title)}</h2>${btn('X','Close',"$('modal').close()")}</div>`+html
 $('modal').showModal();$('modal').scrollTop=0
}
function toggle(id){let p=people.find(p=>p.id===id);p.saved=!p.saved;p.seen=true;$('modal').close();draw();notify(p.saved?'Added to shortlist':'Removed from shortlist')}
function detail(id){
 const p=people.find(p=>p.id===id),missing=p.evidence.filter(e=>!e.quote).map(e=>e.skill)
 popup(p.name,`<div class="stack"><div class="row">${ring(p)} ${p.hits.length} of ${role.skills.length} criteria found</div>
 <div class="row wraprow"><button class="primary" onclick="toggle(${id})">${icon('Bookmark')}${p.saved?'Remove from shortlist':'Shortlist'}</button>${!p.saved?`<button onclick="people.find(p=>p.id===${id}).seen=${!p.seen};$('modal').close();draw()">Mark ${p.seen?'new':'reviewed'}</button>`:''}${btn('Trash2','Delete resume','removePerson('+id+')')}</div>
 <div><h3>Resume evidence</h3><p>${p.examples} criteria appear in likely work examples. Verify each excerpt.</p>
 ${p.hits.map(h=>`<div class="detail"><b>${esc(h.skill)}</b> · <small>${h.applied?'Likely work example':'Mention'}</small><p>“${esc(h.quote)}”</p></div>`).join('')}</div>
 <div><h3>Needs verification</h3><p>${missing.length?esc(missing.join(', '))+' — no clear mention found.':'All criteria mentioned. Confirm proficiency in the interview.'}</p></div>
 <div><h3>Interview prompts</h3>${p.hits.length?'<p>Walk me through a project using '+esc((p.hits.find(h=>h.applied)||p.hits[0]).skill)+'. What did you own and how did you measure success?</p>':''}<p>How would you use ${esc(missing[0]||role.skills.at(-1))} in this role? What trade-offs would you consider?</p></div>
 <details><summary>View extracted resume</summary><pre>${esc(p.text)}</pre></details></div>`)
}
function removePerson(id){if(confirm('Delete this resume from the session?')){people=people.filter(p=>p.id!==id);$('modal').close();draw()}}
function helpMe(){popup('How HireLens works',`<div class="stack"><p>Edit the role with the pencil, or start a new role. Uploading your first batch replaces the fictional sample candidates. Your data stays in this tab and resets on refresh. Downloaded CSV files can retain names and resume evidence outside this tab. Only export authorized data. Spreadsheet formula precautions are not a guarantee; import cells as text when possible.</p><p>Criteria coverage is the percentage of recruiter-selected criteria mentioned, using exact phrases and known aliases. Each criterion counts once. Some negative statements are skipped.</p><p>A small local Naive Bayes classifier trained on illustrative phrases labels likely work examples. The labels are illustrative and can miss context. Coverage does not measure candidate suitability, and the default view is alphabetical. Review each candidate fairly, verify the evidence, and do not use the percentage as a hiring decision. No automatic rejection.</p><p>Job studio formats your role into editable copy and suggests channels using role-based rules.</p><button onclick="if(confirm('Replace the current workspace with sample data?')){reset();$('modal').close()}">Restore sample workspace</button></div>`)}
function editor(fresh=false){
 const r=fresh?{skills:[]}:role
 popup(fresh?'New role':'Edit role',`<form id="roleForm" class="stack">
 ${[['title','Job title'],['company','Company'],['location','Location or remote'],['type','Employment type'],['contact','Application email or link']].map(([k,label])=>`<label>${label}<input name="${k}" value="${esc(r[k])}" ${k==='title'?'required':''} maxlength="120"></label>`).join('')}
 <label>Job description<textarea name="jd" id="jd" required placeholder="Paste the responsibilities and requirements…">${esc(r.jd)}</textarea></label>
 <button type="button" onclick="suggestSkills()">${icon('Sparkles')}Suggest skills from description</button><label>Match criteria, separated by commas<textarea id="skills" style="height:78px" required placeholder="Python, SQL, Excel">${esc(r.skills.join(', '))}</textarea></label>
 <small id="hint">Review suggestions and add any missing job-related skills. All count equally.</small>
 <button class="primary">${fresh?'Create role':'Save and refresh matches'}</button></form>`)
 $('roleForm').onsubmit=e=>{
  e.preventDefault()
  const next=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,v.trim()]))
  next.skills=[...new Map($('skills').value.split(/[,\n]/).map(s=>s.trim()).filter(Boolean).map(s=>[s.toLowerCase(),s])).values()]
  if(!next.title||!next.jd||!next.skills.length||next.skills.length>60||next.skills.some(s=>s.length>80))return $('hint').textContent='Enter a title, description and 1–60 criteria up to 80 characters each.'
  if(fresh&&people.length&&!demo&&!confirm('Starting a new role clears all current resumes. Continue?'))return
  role=next;if(fresh){people=[];demo=false}
  recalc();$('modal').close();home(fresh?0:page)
 }
}
function suggestSkills(){
 const skills=suggest($('jd').value)
 if(skills.length)$('skills').value=skills.join(', ')
 $('hint').textContent=skills.length?'Review these suggestions before saving. Add any missing skills.':'No known skills detected. Enter your own criteria.'
}
function upload(){
 popup('Upload resumes',`<div class="stack"><p>Matching against <b>${esc(role.title)}</b> · ${role.skills.length} criteria. ${demo?'A successful import replaces sample candidates.':''}</p><label class="drop" id="drop">${icon('Upload',28)}Drop resumes here or choose files<input type="file" multiple id="files" accept=".pdf,.txt,.docx"><small>Text PDFs, DOCX or TXT · 10 MB each</small></label>
 <details><summary>Or paste one resume</summary><textarea style="width:100%" id="paste" placeholder="Candidate name on the first line, then resume…"></textarea></details>
 <div id="output" role="status"></div><button class="primary" id="run">Analyze resumes</button></div>`)
 $('drop').ondragover=e=>e.preventDefault()
 $('drop').ondrop=e=>{e.preventDefault();$('files').files=e.dataTransfer.files}
 $('run').onclick=async()=>{
  let files=[...$('files').files],paste=$('paste').value.trim(),out=$('output'),run=$('run'),added=[],errors=[]
  if(paste)files.push(new File([paste],'Pasted resume.txt'))
  if(!files.length||files.length>100){out.textContent='Choose 1–100 files or paste a resume.';return}
  run.disabled=true
  for(const f of files){
   out.textContent='Reading '+f.name
   try{
    const text=(await extract(f)).trim()
    if(text.length<15)throw Error('Too little text. Paste text for scanned resumes.')
    if(text.length>250000)throw Error('Too much text')
    if([...(!demo?people:[]),...added].some(p=>p.text===text))throw Error('Duplicate resume')
    let [name,job]=text.split(/\n+/).map(v=>v.trim()).filter(Boolean)
    if(name.length>48||/@|resume|curriculum vitae/i.test(name))name=f.name.replace(/\.[^.]+$/,'')
    added.push({id:++seq,name,job:job&&job.length<42?job:f.name,text,saved:false,seen:false,...assess(text,role.skills)})
   }catch(e){errors.push(f.name+' — '+e.message)}
   if(!run.isConnected||!$('modal').open)return
  }
  if(added.length){if(demo)people=[];demo=false;people.push(...added);home()}
  run.disabled=false
  const msg=added.length+' resumes analyzed'
  if(errors.length){out.innerHTML='<b>'+msg+'</b><pre>'+esc(errors.join('\n'))+'</pre>';if(added.length){run.textContent='View results';run.onclick=()=>$('modal').close()}}
  else{$('modal').close();notify(msg)}
 }
}
function channels(){
 const s=role.title+' '+role.skills.join(' '),list=[]
 if(/intern|graduate|fresher|entry.level/i.test(s))list.push(['Internshala','Reach students and early-career applicants.'])
 if(/design|figma|illustrat/i.test(s))list.push(['Behance','Review visual portfolios alongside applications.'])
 if(/developer|engineer|python|react|software|data scientist/i.test(s))list.push(['Hirist','Target technology professionals and filter by technical skills.'])
 if(/remote/i.test(role.location))list.push(['We Work Remotely','Reach candidates specifically seeking remote positions.'])
 list.push(['LinkedIn','Find professionals by role and share through employee networks.'],[/india|hyderabad|mumbai|pune|delhi|bengaluru|chennai/i.test(role.location)?'Naukri':'Indeed','Broaden reach through location and job title searches.'])
 return list.slice(0,3)
}
function generate(){
 draft=[role.title+[role.company,role.location,role.type].filter(Boolean).map(v=>' · '+v).join(''),(role.company||'Our team')+' is hiring for the '+role.title+' position.','About the role\n'+role.jd,'Skills we’re looking for\n'+role.skills.map(s=>'• '+s).join('\n'),'How to apply\n'+(role.contact?'Apply via '+role.contact+' with your resume and a short example of relevant work.':'Apply through this posting with your resume and a short example of relevant work.')].join('\n\n')
}
function studio(){
 if(!draft)generate()
 return `<div class="row bar"><h2>Job studio</h2><div class="grow"></div><button onclick="editor()">Edit role</button></div><div class="studio"><section class="card pad"><h3>Job posting</h3><div class="stack"><textarea aria-label="Editable job post" id="post" oninput="draft=this.value">${esc(draft)}</textarea><div class="row wraprow"><button class="primary" onclick="copyPost()">${icon('Copy')}Copy post</button><button onclick="download('job-post.txt',draft,'text/plain')">Download</button><button onclick="generate();draw()">Reset</button></div></div></section><section class="card pad"><h3>Recommended platforms</h3>${channels().map(([n,reason])=>'<div class="detail"><b>'+n+'</b><p>'+reason+'</p></div>').join('')}<p class="muted">Based on the role, skills and location. Review the contact details before publishing.</p></section></div>`
}
async function copyPost(){try{await navigator.clipboard.writeText(draft);notify('Post copied')}catch{$('post').select();notify('Press Ctrl+C to copy the selected text')}}
function download(name,body,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
function exportCSV(){
 const rows=[['Role','Name','Coverage %','Shortlisted','Reviewed','Found','Verify','Evidence'],...visible().map(p=>[role.title,p.name,p.score,p.saved,p.seen,p.hits.map(h=>h.skill).join(', '),p.evidence.filter(h=>!h.quote).map(h=>h.skill).join(', '),p.hits.map(h=>h.skill+' — '+h.quote).join('\n')])]
 if(!demo&&rows.length>1&&!confirm('This CSV includes visible candidates’ names and resume evidence. Export only when authorized and store it securely. Continue?'))return
 download('hirelens.csv',csvDocument(rows),'text/csv')
}
$('help').innerHTML=icon('CircleHelp',20)
reset()
