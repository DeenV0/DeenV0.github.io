// Coursera course certificates, December 2026. Program awards are listed separately.
const groups=[
 ['Hạ tầng, mạng và bảo mật','Infrastructure, networking and security',[
  ['685PHEXWRG3I','Technical Support Fundamentals'],
  ['SNMS413ES1PE','The Bits and Bytes of Computer Networking'],
  ['HF6JC1OTSEVR','System Administration and IT Infrastructure Services'],
  ['KM2IDNTUH3OB','Operating Systems and You: Becoming a Power User'],
  ['FZ6XXHGPG2DX','IT Security: Defense against the digital dark arts'],
  ['Z7A44KBM07PX','Configuration Management and the Cloud']
 ]],
 ['Phần mềm và tự động hóa','Software and automation',[
  ['1Q5GOPE8PLSZ','Crash Course on Python'],
  ['BPT9CS4J4ZYY','Using Python to Interact with the Operating System'],
  ['53H5QD4QHUW0','Introduction to Git and GitHub'],
  ['U3AU88WMA9FD','Troubleshooting and Debugging Techniques'],
  ['2TCNZLOGZ112','Automating Real-World Tasks with Python'],
  ['0P6LK9O0R929','AI for App Building'],
  ['LUF1X2872URT','AI for App Deployment']
 ]],
 ['Mô hình ngôn ngữ và AI tạo sinh','Language models and generative AI',[
  ['VF6IYM0NWX2L','Understanding Large Language Models in Business'],
  ['P2EHYRA89GAX','GenAI and Model Selection'],
  ['RQLQ1HS5LSBL','Selecting the Right LLM with Hugging Face'],
  ['R5IANMGKS0UW','Fine-tuning Language Models for Business Tasks'],
  ['F7I7XFSUR9N6','Advanced RAG Patterns'],
  ['D63IXBYJWE30','Evaluating Large Language Model Outputs: A Practical Guide'],
  ['POF1P4T64ZYY','GenAI Chatbots: Create and Deploy OpenAI-Powered Chatbots'],
  ['CUDBD903H1CZ','Building Production-Ready Apps with Large Language Models'],
  ['J695DRLWNBXG','Production AI Model Development and Ethics']
 ],'Coursera'],
 ['Dữ liệu và học máy','Data and machine learning',[
  ['5YZA8FE0KH9Y','Data Analysis with Python: From Raw Data to Insights','IBM'],
  ['ASSL02OQKOWT','Databases and SQL for Data Science with Python','IBM'],
  ['99Z8P9MH5E4T','Foundations: Data, Data, Everywhere'],
  ['Y62DRMQXR10C','Foundations of Data Science'],
  ['4RRAYY3W2Y4I','Go Beyond the Numbers: Translate Data into Insights'],
  ['SQGXOX0U1ROJ','The Power of Statistics'],
  ['A7Y3JFCRDCMP','Regression Analysis: Simplify Complex Data Relationships'],
  ['SDTNMX5AZMS2','The Nuts and Bolts of Machine Learning'],
  ['88ZM0PXGDNTP','Google Advanced Data Analytics Capstone'],
  ['ZWFLW6H8W5FO','AI for Data Analysis']
 ]],
 ['AI ứng dụng và kỹ năng nghề nghiệp','Applied AI and professional skills',[
  ['8Y7W3CEZA4JI','AI Fundamentals'],
  ['XWZX5K3VTMKD','AI for Brainstorming and Planning'],
  ['0B2EDITC9JAJ','AI for Research and Insights'],
  ['4356NEXP2MUF','AI for Writing and Communicating'],
  ['VR5ZDBNSSJLM','AI for Content Creation'],
  ['PMDFQE3LVPHP','Accelerate Your Job Search with AI'],
  ['1UH01KPZ7FH1','English for Career Development','University of Pennsylvania']
 ]]
]

export function list(target){
  const add=(parent,tag,text='')=>{
    const el=document.createElement(tag)
    el.textContent=text
    parent.append(el)
    return el
  }
  const bar=add(target,'div')
  bar.className='courseTools'
  const query=add(bar,'input')
  query.type='search'
  const picker=add(bar,'select')
  const count=add(bar,'output')
  count.setAttribute('aria-live','polite')
  const labels=[['Tất cả chủ đề','All topics'],...groups]
  labels.forEach((_,i)=>{add(picker,'option').value=i})
  const sections=[]
  for(const [vn,en,items,issuer='Google'] of groups){
    const section=add(target,'details')
    sections.push(section)
    const title=add(section,'summary')
    const label=add(title,'span',document.documentElement.lang==='vi'?vn:en)
    label.dataset.v=vn
    label.dataset.e=en
    add(title,'small',' · '+items.length)
    for(const [code,name,org=issuer] of items){
      const link=add(section,'a',name)
      link.href='https://www.coursera.org/account/accomplishments/verify/'+code
      link.target='_blank'
      link.rel='noopener'
      add(link,'small',org+' ↗')
    }
  }
  const fold=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d')
  function filter(){
    const q=fold(query.value.trim())
    let total=0
    sections.forEach((section,i)=>{
      let n=0
      for(const a of section.querySelectorAll('a')){
        const haystack=[a.firstChild.data,a.lastChild.textContent,...labels[i+1].slice(0,2)].join(' ')
        a.hidden=(picker.selectedIndex>0&&picker.selectedIndex!==i+1)||!fold(haystack).includes(q)
        if(!a.hidden)n++
      }
      section.hidden=!n
      section.open=!!n&&(!!q||!!picker.selectedIndex||i===0)
      section.querySelector('summary small').textContent=' · '+n
      total+=n
    })
    count.textContent=total?total+' / '+target.querySelectorAll('a').length:
      document.documentElement.lang==='vi'?'Không tìm thấy khóa học':'No courses found'
  }
  function localize(){
    const k=document.documentElement.lang==='vi'?0:1
    query.placeholder=['Tìm khóa học, đơn vị cấp…','Find a course or issuer…'][k]
    query.setAttribute('aria-label',query.placeholder)
    picker.setAttribute('aria-label',['Chủ đề','Topic'][k])
    labels.forEach((pair,i)=>picker.options[i].textContent=pair[k])
    filter()
  }
  query.oninput=picker.onchange=filter
  new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
  localize()
}
