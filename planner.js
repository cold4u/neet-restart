'use strict';
const paths={
 book:'M12 6C8 3 5 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-6-1-10 2v15',
 pen:'M4 16 16 4a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4M13 21h8',
 walk:'M14 5a2 2 0 1 1 0-4 2 2 0 0 1 0 4M6 13l1-4 5-2 4 5h4M12 8l-2 6 5 3 1 5M10 14l-2 5-4 3',
 moon:'M21 13a9 9 0 0 1-10-10 9 9 0 1 0 10 10M18 2v6m-3-3h6',
 prev:'m14 6-6 6 6 6',next:'m10 6 6 6-6 6',check:'M5 12l4 4 10-10',reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
 play:'M6 4v16l14-8Z',pause:'M7 4h3v16H7zM15 4h3v16h-3z'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path '+(['play','pause'].includes(k)?'fill="currentColor" ':'')+'d="'+paths[k]+'"/></svg>';
const key='neet-restart-v1', main=document.querySelector('main');
function dateNum(){const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
let state={start:dateNum(),checks:{},answers:[],timers:{}};
function memory(){document.querySelector('#stored').textContent='Storage unavailable. Progress lasts until you close or reload this page.'}
try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{memory()}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{memory()}}
save();
const today=()=>Math.min(118,Math.max(0,dateNum()-state.start));
let day=today(), page='',q=state.answers.length;
const first=[
 ['Cell theory','Read about cell theory','Open NCERT sections 8.1 and 8.2. Read for 10 minutes.','Recall three ideas','Close the book. What is a cell? Who proposed cell theory? What did Virchow add?',15],
 ['Two cell types','Compare the two cell types','Read about prokaryotic and eukaryotic cells.','Make a small table','Write two differences from memory, then check them.',20],
 ['Plant & animal cells','Look at the diagrams','Find three features in each type of cell.','Draw from memory','Sketch both cells and label three parts of each.',30],
 ['Cell membranes','Study the cell boundary','Read about membranes, cell walls and transport.','Explain osmosis','Use your own words and check with the book.',40],
 ['Cell organelles','Follow a protein','Trace its route from rough ER to the Golgi apparatus.','Recall each job','Name one function each of ER, Golgi and lysosomes.',40],
 ['Inside the cell','Study the structures','Review mitochondria, plastids, ribosomes and the nucleus.','Test your recall','Redraw a mitochondrion and label its folds.',60],
 ['Cell biology quiz','Take the 10-question quiz','Close your book and try the quiz in 15 minutes.','Review the answers','Check every guess and mistake against NCERT.',30]
];
const weeks=[
 ['Cells and their functions',0,'Cell theory, cell types and organelles','Next week','Next week'],
 ['Cell division and biomolecules',75,'Cell cycle|Mitosis|Meiosis|Carbohydrates and lipids|Proteins and enzymes|Nucleic acids','Mole concept','Units and dimensions'],
 ['Human reproduction',120,'Reproductive systems|Gamete formation|Menstrual cycle|Fertilisation|Development|Reproductive health','Atomic structure','Motion graphs'],
 ['Reproduction and ecology',150,'Flowers|Pollination|Double fertilisation|Populations|Ecosystems|Biodiversity','Periodic trends','Motion in a straight line'],
 ['Human physiology I',180,'Breathing|Gas transport|Blood|Heart|Circulation|Excretion','Chemical bonding','Forces and motion'],
 ['Human physiology II',195,'Muscles|Skeleton|Neurons|Nerve impulses|Hormones|Endocrine glands','Redox reactions','Work and energy'],
 ['Health and microbes',210,'Pathogens|Immunity|Vaccination|Human health|Microbes in food|Microbes in industry','Mole calculations','Power and energy'],
 ['Genetics',240,'Mendel’s laws|Dihybrid crosses|Inheritance patterns|Chromosomes|Pedigrees|Genetic disorders','Organic chemistry basics','Electric charges and fields'],
 ['DNA and evolution',240,'DNA structure|Replication|Transcription|Translation|Natural selection|Evolution','Hydrocarbons','Electric potential'],
 ['Biotechnology',240,'Enzymes|Vectors|DNA isolation|PCR|Bioreactors|Applications','Organic reactions','Current electricity'],
 ['Plant physiology',240,'Light reactions|Carbon fixation|Plant respiration|Glycolysis|Growth|Plant hormones','Coordination compounds','Dual nature'],
 ['Diversity',255,'Classification|Microbes and fungi|Plant groups|Invertebrates|Vertebrates|Animal diversity','Chemical kinetics','Atoms and nuclei'],
 ['Structure and function',270,'Roots and stems|Leaves|Floral features|Plant anatomy|Animal tissues|Frog anatomy','Bonding and kinetics','Electronic devices'],
 ['First timed paper',240,'Timed mock|Review mistakes|Cell revision|Physiology revision|Genetics revision|Repeat missed questions','Revisit weak topics','Check formula recall'],
 ['Review and repair',240,'Timed mock|Review mistakes|Reproduction revision|Ecology revision|Diversity revision|Repeat missed questions','Practise calculations','Redo missed numericals'],
 ['Exam practice',240,'Timed mock|Review mistakes|Plant revision|Biotechnology revision|Mixed practice|Review guesses','Revise reactions','Revise key formulas'],
 ['Final revision',240,'Timed mock|Review mistakes|Diagrams|Weak topics|Short mixed set|Light revision','Review errors','Review errors']
];
const minutes=m=>m<60?m+' min':Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':'');
function lesson(d){
 const w=Math.floor(d/7),i=d%7,[theme,n,b,c,p]=weeks[w];
 if(!w)return first[i];
 if(i===6)return ['Weekly review','Try a mixed set','Use topics from this week. Start with 10 questions and build toward 30.','Redo your errors','Rework two misses and check the official NEET notices.',Math.min(n,90)];
 const topic=b.split('|')[i];
 if(w>=13){
 if(i===0)return [topic,'Sit a full practice paper','Follow the latest official timing. Take a proper break afterwards.','Record the result','Note correct, wrong and skipped answers. Review tomorrow.',n];
 return [topic,'Work through your notes','Begin with '+topic.toLowerCase()+'. Mark guesses and solve missed questions again.','Check Chemistry and Physics',c+' in Chemistry. '+p+' in Physics. Take breaks between subjects.',n];
 }
 return [topic,'Biology practice','Study '+topic.toLowerCase()+'. Close NCERT, recall three points and solve five questions.',w===1?(i%2?'Physics':'Chemistry')+' practice':'Chemistry and Physics',w===1?(i%2?p:c)+'. Try one worked example and two questions.':'Study '+c.toLowerCase()+' and '+p.toLowerCase()+'. Try two problems per subject.',n];
}
const questions=
[["Which statement reflects Virchow’s contribution to cell theory?", "Only plants have cells.", "Cells arise from existing cells.", "All cells have a nucleus.", "Organelles form spontaneously."], ["Which feature distinguishes a typical bacterial cell from a plant cell?", "It has a cell wall.", "It contains DNA.", "It lacks a membrane-bound nucleus.", "It contains ribosomes."], ["Which structure is present in a typical leaf cell but absent in an animal cell?", "Cellulose cell wall", "Plasma membrane", "Mitochondrion", "Nucleus"], ["A cell is placed in a hypotonic solution. Which way does water move overall?", "Out of the cell", "Only along the membrane", "There is no net movement.", "Into the cell"], ["What gives the rough endoplasmic reticulum its appearance?", "Starch grains", "Attached ribosomes", "DNA fibres", "Cristae"], ["Which organelle modifies and packages proteins received from the ER?", "Nucleolus", "Mitochondrion", "Golgi apparatus", "Chloroplast"], ["Which compartment contains enzymes for intracellular digestion?", "Lysosome", "Ribosome", "Centriole", "Nucleolus"], ["Cristae are folds in which membrane?", "Outer nuclear membrane", "Cell membrane", "Outer mitochondrial membrane", "Inner mitochondrial membrane"], ["A granum inside a chloroplast is a stack of which structures?", "Ribosomes", "Thylakoids", "Cristae", "Chromosomes"], ["Which structure directly assembles amino acids into a polypeptide?", "Golgi apparatus", "Lysosome", "Ribosome", "Cell wall"]];
const correct=[1,2,0,3,1,2,0,3,1,2], why=[
'Virchow added that new cells come from cells already present.',
'Bacteria have DNA but no membrane enclosing it in a nucleus.',
'A plant cell has a cellulose wall outside its plasma membrane.',
'Water enters the cell by osmosis from the more dilute solution.',
'Ribosomes on the outer surface give the membrane its rough appearance.',
'The Golgi apparatus sorts and packages proteins from the ER.',
'Lysosomes contain digestive enzymes that break down materials.',
'The folds of the inner mitochondrial membrane increase its surface area.',
'Thylakoids are membrane sacs. A stack is called a granum.',
'Ribosomes read mRNA and join amino acids to make a polypeptide.'
];
const pad=n=>String(n).padStart(2,'0');
const taskNames=['book','pen','walk','moon'];
function checks(d){return state.checks[d]||[false,false,false,false]}
function checklist(){
 const a=lesson(day),m=day<3?10:day<6?15:20;
 const tasks=[[a[1],a[2]],[a[3],a[4]],['Take a '+m+'-minute walk','After a meal, head outside at an easy pace.'],['Wind down for bed','Put your phone away 30 minutes before sleep.']];
 const count=checks(day).filter(Boolean).length;
 return `<div class="row"><h2>${day===today()?'Today’s checklist':'Day '+(day%7+1)+' checklist'}</h2><span class="count" aria-live="polite">${count} of 4 done</span></div>
 <div class="track"><div style="width:${count*25}%"></div></div>
 ${tasks.map(([title,info],i)=>`<label class="task"><span class="tile v${i}">${icon(taskNames[i])}</span><span><b>${title}</b><small>${info}</small></span><input type="checkbox" data-check="${i}" ${checks(day)[i]?'checked':''}></label>`).join('')}
 ${day===6?'<a class="primary" href="#quiz">Open cell quiz</a>':''}
 <div class="tip">${count===4?'All four done. Set out the next page and take a break.':'Short on energy? Read one paragraph and answer one question. <button class="text" data-do="short">Try 5 minutes</button>'}</div>`
}
function weekPanel(){
 let w=Math.floor(day/7);
 return `<div class="row"><h2>Week ${w+1}</h2><div class="flex">
 <button class="circle" data-day="${(w-1)*7}" aria-label="Previous week" ${!w?'disabled':''}>${icon('prev')}</button>
 <button class="circle" data-day="${(w+1)*7}" aria-label="Next week" ${w===16?'disabled':''}>${icon('next')}</button></div></div>
 ${Array.from({length:7},(_,i)=>{
 let d=w*7+i,a=lesson(d),done=checks(d).every(Boolean);
 return `<button data-day="${d}" ${d===day?'aria-current="step"':''} class="day ${done?'done':''}"><span class="num">${done?icon('check'):i+1}</span>${a[0]}<small>${minutes(a[5])}</small></button>`}).join('')}
 ${day!==today()?'<div class="tip"><button class="text" data-do="back">Back to today</button><button class="text" data-do="set">Set as today</button></div>':''}`
}
function dashboard(){
 const a=lesson(day);
 main.innerHTML=`<section class="hero">
 <div class="eyebrow">Week ${Math.floor(day/7)+1} <i></i> Day ${1+day%7}</div>
 <h1 class="${a[0].length>17?'long':''}">${a[0]}</h1>
 <div class="meta">${icon('book')}${day<7?'Biology <i></i> Class 11 <i></i> Chapter 8':'Daily goal <i></i> '+minutes(a[5])+' <i></i> '+(day===today()?'Today':'Preview')}</div>
 <div class="timer" id="controls"></div></section>
 <div class="grid"><section id="tasks" class="panel">${checklist()}</section>
 <aside class="panel week">${weekPanel()}</aside></div>
 ${day>=7?'<div class="tip">Use 25-minute blocks with short breaks. Your timer runs one block at a time. <a href="#plan">View study plan</a></div>':''}`;
 controls()
}
function timer(){
 const t=state.timers[day]||{left:Math.min(lesson(day)[5],25)*60000};
 if(t.end){t.left=Math.max(0,t.end-Date.now());if(t.left===0){delete t.end;save()}}
 return t
}
function timeLabel(t){let s=Math.ceil(t.left/1000);return pad(Math.floor(s/60))+':'+pad(s%60)}
function controls(){
 const t=timer();
 document.querySelector('#controls').innerHTML=`<button class="primary" data-do="toggle">${icon(t.end?'pause':'play')}${t.end?'Pause':!t.left?'Again':t.started?'Resume':'Start focus'}</button><output role="timer" aria-live="off">${timeLabel(t)}</output>${state.timers[day]?'<button class="circle" aria-label="Reset timer" data-do="reset">'+icon('reset')+'</button>':''}`
}
setInterval(()=>{
 if(page!=='today'||!state.timers[day]?.end)return;
 let t=timer();if(t.end)document.querySelector('output').textContent=timeLabel(t);
 else{controls();document.querySelector('#controls').insertAdjacentHTML('afterend','<p role="status" id="finished">Block done. Take a short break.</p>')}
},400);
const intro=(k,title,sub)=>`<div class="sub"><div class="eyebrow">${k}</div><h1>${title}</h1><p>${sub}</p></div>`;
function plan(){
 const w=Math.floor(today()/7);
 main.innerHTML=intro('NEET UG 2027','17-week study plan','Start small. Increase your study time when the current week feels manageable.')+
 `<div class="grid"><div class="panel"><h2>Weekly chapters</h2>
 ${weeks.map(([title,m,b,c,p],i)=>`<details ${i===w?'open':''}><summary>Week ${i+1} · ${title}</summary>
 <p>${i?'Up to '+minutes(m)+' a day.':'15–60 minutes a day.'} ${i===1?'Try three 25-minute blocks. Use two for Biology, then alternate Chemistry and Physics.':i>1&&i<13?'Give Biology about half your time. Split the rest across Chemistry, Physics and review.':''}</p>
 <p>${b.split('|').join(' · ')}</p>${i?'<p><b>Chemistry</b> · '+c+'<br><b>Physics</b> · '+p+'</p>':''}
 <button class="outline" data-day="${i*7}">Open week ${i+1}</button></details>`).join('')}</div>
 <aside class="stack"><div class="panel"><h2>Planning for 350</h2><p>One possible split is 240 in Biology, 70 in Chemistry and 40 in Physics. Use your mock scores to choose what to revisit.</p><p>In the 2026 pattern, 92 correct, 18 wrong and 70 blank gives 350 marks. Check the 2027 bulletin for changes.</p></div>
 <div class="panel resources"><h2>Question practice</h2><p>Begin with five questions. Review guesses as well as mistakes. Retry them after two days and again after a week.</p>
 ${['biology/cell-the-unit-of-life','biology','chemistry','physics'].map((x,i)=>`<a target="_blank" rel="noopener" href="https://questions.examside.com/past-years/medical/neet/${x}">${['Cell biology','Biology','Chemistry','Physics'][i]} · ExamSIDE</a>`).join('')}</div>
 <div class="panel resources"><h2>Exam updates</h2><p>This is a suggested priority order. Dates and topics may change. Check each week for registration.</p><a href="https://neet.nta.nic.in/">NTA announcements</a><a href="https://neet.nta.nic.in/document/syllabus-for-neet-ug-2026-examination/">2026 syllabus</a><a href="https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602231394640855.pdf#page=26">2026 marking scheme</a></div></aside></div>`
}
function routine(){
 const parts=[
 ['Morning','Before opening a game or short videos, have breakfast and open NCERT. If you woke up late, start from here anyway.'],
 ['First study block','Read for five minutes. Close the book and explain one idea in your own words. If your mind wanders, touch the last line you remember and read the next sentence aloud.'],
 ['When a topic feels confusing','Try a short Hinglish lecture on that one idea. Pause after a few minutes and say it back. Write the key words in English as they appear in NCERT.'],
 ['After a meal','Walk for 10 minutes at a comfortable pace. Build up gradually. Keep meals and breaks regular.'],
 ['Free time','Keep a planned time for entertainment. Pick an end time before you start and avoid starting another match near it. Try ending 30 minutes earlier than usual.'],
 ['Before bed','Leave your phone away from bed for the last 30 minutes. Write down one thing you learned, one worry and your first task tomorrow. Aim for a regular wake time and enough sleep.']
 ];
 main.innerHTML=intro('Everyday habits','A flexible routine','Follow the order even when your day starts late.')+`<div class="grid"><section class="panel stack">${parts.map(([a,b])=>`<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</section>
 <aside class="stack"><section class="panel"><h2>On a difficult day</h2><p>Open the book for five minutes. Answer one question and count that as studying. Continue tomorrow without doubling your workload.</p></section>
 <section class="panel"><h2>Sunday check-in</h2><p>How many days did you study? What was the easiest moment to begin? Choose one change for the week ahead.</p><p>To repeat a week, open it in Study plan, choose its first day and select “Set as today”. Your checkmarks will stay in place.</p></section>
 <section class="panel"><h2>Study offline</h2><p>Print the planner and try the quiz away from your phone.</p><p><a href="NEET-restart.pdf" download>Download the workbook</a></p></section></aside></div>`
}
function quiz(){
 let answers=state.answers,score=answers.filter((x,i)=>x===correct[i]).length;
 let s=intro('Biology · Chapter 8','Cell biology quiz','Ten practice questions. Choose an answer to see why it works.');
 if(q>=10)s+=`<div class="panel"><h2>${score} out of 10 correct</h2><p>Review each answer, including any guesses.</p>
 ${questions.map((a,i)=>`<details><summary>${i+1}. ${a[0]}</summary><p>Your answer · ${a[answers[i]+1]}</p><p>Correct answer · ${a[correct[i]+1]}</p><p>${why[i]}</p></details>`).join('')}
 <div class="row"><button class="outline" data-do="retry">Try again</button><button class="primary" data-day="6">Day 7 review</button></div></div>`;
 else{
 let a=questions[q],answered=answers[q]!=null;
 s+=`<section class="panel"><div class="row"><b>Question ${q+1} of 10</b><span class="count">${score} correct</span></div><div class="track"><div style="width:${10*answers.length}%"></div></div><h2>${a[0]}</h2>
 ${a.slice(1).map((x,i)=>`<button class="answer ${answered?(correct[q]===i?'ok':answers[q]===i?'no':''):''}" data-answer="${i}" ${answered?'disabled':''}><b>${'ABCD'[i]}</b>${x}</button>`).join('')}
 ${answered?`<div class="tip" role="status"><b>${answers[q]===correct[q]?'Correct!':'Correct answer · '+'ABCD'[correct[q]]}</b>${why[q]}</div><div class="row"><button class="primary" data-do="advance">${q===9?'See results':'Next question'}</button></div>`:''}</section>`
 }
 main.innerHTML='<div class="quiz">'+s+'</div>'
}
function render(){
 const pages={today:dashboard,plan,quiz,routine};
 page=location.hash.slice(1);if(!Object.hasOwn(pages,page))page='today';
 document.querySelectorAll('nav a').forEach(el=>{if(el.hash==='#'+page)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
 pages[page]();window.scrollTo(0,0)
}
function showDay(d){
 day=d;if(location.hash!=='#today')location.hash='today';else render()
}
main.addEventListener('change',e=>{
 const i=e.target.dataset.check;if(i==null)return;
 const v=checks(day);v[i]=e.target.checked;state.checks[day]=v;save();
 document.querySelector('#tasks').innerHTML=checklist();
 document.querySelector('.week').innerHTML=weekPanel();
 document.querySelector('[data-check="'+i+'"]').focus({preventScroll:true})
});
main.addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return;
 const d=button.dataset;
 if(d.day!=null)return showDay(+d.day);
 if(d.answer!=null&&state.answers.length===q){state.answers.push(+d.answer);save();quiz();document.querySelector('[data-do="advance"]').focus({preventScroll:true});return}
 switch(d.do){
 case 'toggle':{
 const t=timer();if(t.end)delete t.end;
 else{if(!t.left)t.left=t.duration||Math.min(lesson(day)[5],25)*60000;t.started=true;t.end=Date.now()+t.left}
 state.timers[day]=t;break
 }
 case 'reset':delete state.timers[day];break;
 case 'short':state.timers[day]={left:300000,duration:300000,started:true,end:Date.now()+300000};window.scrollTo(0,0);break;
 case 'advance':q++;quiz();window.scrollTo(0,0);return;
 case 'retry':state.answers=[];save();q=0;quiz();window.scrollTo(0,0);return;
 case 'back':return showDay(today());
 case 'set':state.start=dateNum()-day;save();return render();
 default:return;
 }
 save();document.querySelector('#finished')?.remove();controls()
});
document.querySelectorAll('a[href="#today"]').forEach(a=>a.addEventListener('click',()=>{day=today();if(page==='today')render()}));
window.addEventListener('hashchange',render);
render();
