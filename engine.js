const dictionary=`React|reactjs|react.js
TypeScript|ts
JavaScript|js|ecmascript
Next.js|nextjs|next js
CSS|css3|tailwind|scss|styled components
Testing|jest|vitest|cypress|playwright|unit tests|testing library|selenium
Accessibility|a11y|wcag|aria
REST APIs|rest|restful|rest api
HTML|html5
Vue|vue.js|vuejs
Angular
Redux
Figma
Git|github|gitlab
Node.js|nodejs|node js
Python
Java
C++
C#
Embedded C
STM32
Verilog
VHDL
FPGA
FreeRTOS|rtos
PCB|kicad
MATLAB
IoT
Arduino
Linux
SQL|postgresql|mysql
Excel
Power BI|powerbi
Tableau
Data analysis|data analytics
Machine learning|ml
Deep learning
TensorFlow
PyTorch
Pandas
NLP|natural language processing
AWS|amazon web services
Docker
Kubernetes|k8s
Azure
Agile|scrum
Product management
Project management
User research
Prototyping
UI design|user interface design
UX design|user experience design
SEO|search engine optimization
Google Ads
Digital marketing
Content writing
Salesforce
CRM
B2B
Sales
Recruitment|recruiting|talent acquisition
Onboarding
Accounting
Tally
Financial modeling
AutoCAD
SolidWorks
Communication
Leadership`.split('\n').map(s=>s.split('|'))
const pattern=k=>new RegExp('(?:^|[^a-z0-9])(?:'+(dictionary.find(a=>a.some(v=>v.toLowerCase()===k.toLowerCase()))||[k]).map(v=>v.replace(/[^a-z0-9 ]/gi,c=>'\\'+c)).join('|')+')(?=$|[^a-z0-9])','i')
function suggest(jd){return dictionary.filter(a=>pattern(a[0]).test(jd)).map(a=>a[0])}
// Two-class multinomial naive Bayes. Learn action context versus a bare skill list.
const seeds=[
['skills tools frameworks languages platforms familiar with','basic knowledge of coursework training certifications','technical stack technologies used skills include','experience with exposure to proficient in','interests fundamentals beginner concepts learning course'],
['built and shipped a dashboard using','created and deployed a service for users','implemented tests and reduced errors by','led team delivered project improved performance','designed and developed a product using','managed campaigns increasing revenue by','automated workflows saved hours per week','integrated maintained migrated optimized launched','analyzed data produced reports for clients','conducted research increased conversion by']]
const words=s=>s.toLowerCase().match(/[a-z]+/g)||[]
const train=seeds.map(c=>words(c.join(' '))), vocab=new Set(train.flat())
function action(s){
 const values=train.map(c=>words(s).filter(w=>vocab.has(w)).reduce((sum,w)=>sum+Math.log((1+c.filter(z=>z===w).length)/(vocab.size+c.length)),0))
 return values[1]-values[0]>.62
}
function assess(text,skills){
 const lines=text.split(/\n|[•;]|(?<=[.!?])\s+/).map(x=>x.trim()).filter(Boolean)
 const evidence=skills.map(skill=>{
  const re=pattern(skill)
  const quotes=lines.filter(s=>re.test(s)&&!/(?:\bno\b|never|without|not |lack of|haven't|don't|want to learn|planning to learn)/i.test(s))
  const applied=quotes.find(action)
  return {skill,quote:applied||quotes[0],applied:!!applied}
 })
 const hits=evidence.filter(x=>x.quote)
 return {evidence,hits,score:skills.length?Math.round(100*hits.length/skills.length):0,examples:hits.filter(x=>x.applied).length}
}
async function docx(buffer){
 const view=new DataView(buffer),u=i=>view.getUint32(i,true),h=i=>view.getUint16(i,true),decode=x=>new TextDecoder().decode(x)
 let i=buffer.byteLength-22
 while(i>0&&u(i)!==0x06054b50)i--
 if(!i)throw Error('Invalid DOCX')
 let j=u(i+16)
 for(let n=h(i+10);n>0;n--){
  if(u(j)!==0x02014b50)break
  if(decode(buffer.slice(j+46,j+46+h(j+28)))==='word/document.xml'){
   const p=u(j+42),start=p+30+h(p+26)+h(p+28),data=buffer.slice(start,start+u(j+20))
   if(u(j+24)>15e6)throw Error('Document too large')
   let xml
   if(h(j+10)===0)xml=decode(data)
   else{
    const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
    let total=0,parts=[]
    while(true){const {done,value}=await reader.read();if(done)break
     if((total+=value.length)>15e6){await reader.cancel();throw Error('Document too large')}
     parts.push(value)}
    xml=await new Blob(parts).text()
   }
   const root=new DOMParser().parseFromString(xml,'application/xml')
   return [...root.getElementsByTagNameNS('*','p')].map(p=>[...p.getElementsByTagNameNS('*','t')].map(t=>t.textContent).join('')).join('\n')
  }
  j+=46+h(j+28)+h(j+30)+h(j+32)
 }
 throw Error('Unreadable DOCX')
}
async function extract(file){
 if(file.size>10e6)throw Error('10 MB maximum')
 if(/\.txt$/i.test(file.name))return file.text()
 if(/\.docx$/i.test(file.name))return docx(await file.arrayBuffer())
 if(!/\.pdf$/i.test(file.name))throw Error('Use PDF, DOCX or TXT')
 const pdf=await import('./vendor/pdf.min.mjs')
 pdf.GlobalWorkerOptions.workerSrc='./vendor/pdf.worker.min.mjs'
 const doc=await pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise
 try{
 if(doc.numPages>40)throw Error('40 pages maximum')
 let out=''
 for(let i=1;i<=doc.numPages;i++){
  const page=await doc.getPage(i),content=await page.getTextContent()
  out+=content.items.map(x=>x.str+(x.hasEOL?'\n':' ')).join('')+'\n'
 }
 return out
 }finally{await doc.destroy()}
}

// Quote every cell and prefix values that can be interpreted as spreadsheet formulas.
// This is a precaution, not a guarantee for every spreadsheet/import mode.
function csvCell(value){
 const text=String(value??'')
 const dangerous=/^[\s\p{Cc}\p{Cf}]*[=+@\-＝＋＠－]/u.test(text)||/^[\s\p{Cc}\p{Cf}]*[\t\r\n]/u.test(text)
 return '"'+(dangerous?"'":'')+text.replaceAll('"','""')+'"'
}
function csvDocument(rows){
 return '\ufeff'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n')
}
