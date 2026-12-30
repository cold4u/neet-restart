'use strict';
const paths={
 leaf:'M3 21Q8 11 16 8M6 16C2 4 16 6 21 2Q22 22 6 16Z',
 strength:'M2 10v4M5 6v12M8 8v8M8 12h8M16 8v8M19 6v12M22 10v4',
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
const DAY=86400000, target=()=>Date.parse(state.exam||'2027-05-02')/DAY;
const total=()=>Math.max(1,target()-state.start);
const today=()=>Math.min(total()-1,Math.max(0,dateNum()-state.start));
const dateLabel=(n,long=false)=>new Date(n*DAY).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:long?'numeric':undefined,timeZone:'UTC'});
const subjects={b:'Biology',c:'Chemistry',p:'Physics'};
state.drill??={};state.reviewed??={};state.testLog??={};
let day=today(), page='',q=state.answers.length;
const minutes=m=>m<60?m+' min':Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':'');
const base='https://lumineet.com/past-papers/neet/';
const ext=(url,text)=>`<a href="${url}" target="_blank" rel="noopener">${text}</a>`;
const ref=([y,n])=>ext(base+y+'#q-'+n,y+' · Q'+n);
const sample=id=>courses[id][2].slice().reverse();
const yearsIn=refs=>new Set(refs.map(r=>r[0])).size;
const questionsSince=(id,y)=>courses[id][2].filter(x=>x[0]>=y).length;
const weeksData=[
['Cell biology',15,'b2:Cell theory|Two cell types|Plant and animal cells|Cell membranes|Cell organelles|Inside the cell','',''],
['Division and molecules',75,'b11:Cell cycle and DNA content|Stages of mitosis|Meiosis I vs II|b8:Carbs and lipids|Proteins and nucleic acids|Enzymes and cofactors','c13:Moles from mass|Counting particles|Limiting reactants','p7:SI and conversions|Dimensions|Relative errors'],
['Health and reproduction',120,'b5:Pathogens and diseases|Immunity and antibodies|b4:Reproductive systems|Gamete formation|Menstrual cycle|Fertilisation to birth','c14:Atomic models|Orbitals|Quantum numbers|c17:Periodic table|Atomic radii|Ionisation trends','p18:Signs and units|Speed vs velocity|Position graphs|Acceleration|Velocity graphs|Motion equations'],
['Flowers and reproduction',150,'b23:Reproductive health|b6:Anther and pollen|Ovule and embryo sac|Pollination|Double fertilisation|Seed and fruit','c5:Lewis structures|Ionic bonding|VSEPR shapes|Hybridisation|Bond order|Hydrogen bonds','p10:Vectors and forces|Free-body diagrams|Newton’s laws|Impulse|Friction|Equilibrium'],
['Inheritance',180,'b3:Mendel’s crosses|Dihybrid ratios|ABO and codominance|Linkage and sex linkage|Pedigrees and trisomies|b0:DNA structure','c19:Oxidation numbers|Redox balance|c0:Heat and work|First law|Enthalpy and Hess|Entropy and Gibbs','p12:Work and signs|Kinetic energy|Work-energy theorem|Potential energy|Conservation|Power'],
['Molecular genetics',195,'b0:Genetic material evidence|DNA replication|Transcription|Genetic code|Translation and lac operon|Genome and fingerprints','c4:Equilibrium constants|Reaction quotient|Le Chatelier|Acids and bases|pH and buffers|Solubility product','p19:Coulomb force|Electric field|Superposition|Electric dipole|Flux|Gauss law'],
['Biotechnology',210,'b1:Restriction enzymes|Vectors and ori|PCR and gels|Bioreactors|b20:Bt crops and RNAi|Insulin and diagnostics','c6:Nomenclature|Isomers|Bond cleavage|Inductive effect|Resonance|Intermediates','p4:Potential|Potential energy|Equipotentials|Capacitance|Capacitor networks|Stored energy'],
['Evolution and ecology',225,'b10:Evolution evidence|Selection and drift|Hardy–Weinberg|b9:Population attributes|Growth curves|Species interactions','c3:Alkanes|Alkenes|Addition rules|Alkynes|Benzene|Substitution','p0:Ohm’s law|Resistance|Series and parallel|Cells and EMF|Kirchhoff rules|Wheatstone bridge'],
['Ecosystems and microbes',240,'b22:Productivity|Energy and pyramids|b19:Species diversity|Conservation|b26:Microbial products|Microbes and waste','c2:Carbonyl structure|Aldehydes vs ketones|Addition reactions|Named reactions|Carboxylic acids|Acidity order','p2:Energy bands|Semiconductors|Diode bias|Rectifiers|Zener diode|Logic circuits'],
['Diversity',240,'b17:Five kingdoms|Viruses and viroids|b12:Algae and bryophytes|Vascular plant groups|b7:Symmetry and coelom|Non-chordates','c7:Electronic structure|Oxidation states|Magnetic moment|Colour and trends|Lanthanides|Actinides','p6:Photoelectric effect|Work function|Stopping potential|Matter waves|p9:Displacement current|EM spectrum'],
['Animals and hormones',240,'b7:Chordate traits|Vertebrate classes|b14:Animal tissues|Frog anatomy|b15:Endocrine glands|Hormone disorders','c1:Ligands|Oxidation numbers|Naming complexes|Isomerism|Valence bond theory|Crystal field splitting','p1:Mirror signs|Refraction|Total reflection|Thin lens formula|Lens power|Optical instruments'],
['Plant structure and circulation',255,'b13:Root, stem and leaf|Flower and fruit|Families and floral formulae|b25:Tissues and sections|b21:Blood and clotting|Heart and cardiac cycle','c8:Rate laws|Order|Zero order|First order|Half-life|Arrhenius plots','p20:Huygens principle|Interference|Fringe width|Diffraction|Polarisation|Malus’s law'],
['Plant physiology',255,'b16:Pigments and light reactions|Calvin cycle|C4 and photorespiration|b18:Growth curves|Differentiation|Plant hormones','c16:Carbohydrates|Amino acids|Proteins|Enzymes|Vitamins|DNA vs RNA','p17:Ideal gas law|Kinetic pressure|RMS speed|Degrees of freedom|Equipartition|Mean free path']
];
function parseTrack(s){
 let id;
 return s?s.split('|').map(t=>{if(t.includes(':'))[id,t]=t.split(':');return {id,t}}):[]
}
const tracks=weeksData.map(w=>w.slice(2).map(parseTrack));
const assigned={};
tracks.forEach((week,w)=>week.forEach((list,j)=>list.forEach(({id},i)=>{
 (assigned[id]??=[]).push(w*7+(w===1&&j?i*2+j-1:i))
})));
const foundation=['b2','b11','c13','c14','c17','c19','c6','p7','p18','p10','p12','p19'];
const mockThemes=['Genetics and cells','Health and reproduction','Ecology and diversity','Plant and animal systems'];
const revision=[
 ['b0','c5','p0'],['b3','c1','p7'],['b11','c13','p2'],['b1','c7','p6'],
 ['b4','c14','p10'],['b5','c0','p9'],['b6','c8','p1'],['b23','c16','p12'],
 ['b7','c4','p19'],['b9','c2','p4'],['b22','c6','p20'],['b12','c3','p17'],
 ['b15','c1','p0'],['b16','c7','p2'],['b13','c5','p6'],['b21','c8','p7']
];
function entries(d){
 if(total()-d<=4&&total()>7)return [];
 const w=Math.floor(d/7),i=d%7;
 if(i===6)return [];
 if(w<13)return tracks[w].map((list,j)=>w===1&&j?(i%2===j-1?list[Math.floor(i/2)]:null):list[i]).filter(Boolean);
 if(i<2)return [];
 return revision[((w-13)%4)*4+i-2].map(id=>({id,t:courses[id][0]}))
}
const finalFour=[
 ['Biology diagrams','Revisit DNA, cell division, the heart and embryo sac. Label each without notes.','Check 15 old errors','Choose ten Biology errors and five from the other subjects. Stop after review.',150],
 ['Formula review','Spend 45 minutes on Biology tables and diagrams.','Two short sets','Redo five missed Chemistry questions and five Physics numericals. Check units.',120],
 ['Recall and logistics','Use familiar NCERT pages. Explain five facts aloud. Skip new chapters.','Check official instructions','Check the admit card, test location, reporting time and items required by NTA.',75],
 ['Rest and prepare','Read your short recall sheet once. Avoid a last-minute mock.','Prepare for tomorrow','Check your bag and route against the admit card. Wind down at your usual time.',30]
];
const fullName=id=>subjects[id[0]]+' · Class '+courses[id][1]+' · '+courses[id][0];
function lesson(d){
 const w=Math.floor(d/7),i=d%7,remaining=total()-d;
 if(remaining<=4&&total()>7){const a=finalFour[4-remaining];return [a[0],...a]}
 if(!w)return first[i];
 if(i===6)return ['Weekly review','Try a mixed set','Set '+(w===1?10:w<4?20:40)+' questions from this week. Choose at least half from Biology.','Check your errors','Redo two guesses and check official notices. Leave time to rest.',w===1?40:90];
 if(w>=13){
 if(!i)return ['Timed paper','Practise one full paper','Use the current NTA timing. Try a paper you have not solved. If the exam is less than a week away, review a prior mock instead.','Log your score','Use the official key and scoring rules for that year. Flag guesses for tomorrow.',remaining<7?90:210];
 if(i===1)return ['Mock review','Recover Biology marks','Look up each wrong or guessed Biology answer in NCERT.','Redo calculations','Redo missed Physics and Chemistry questions. Note formula, concept or time errors.',180];
 const [b,c,p]=entries(d);
 return [b.t,fullName(b.id),'Draw a diagram, recall five facts and solve 25 Biology questions.',c.t+' • '+p.t,'Redo 10 questions per subject. Review all guesses.',210]
 }
 const [b,...others]=entries(d),n=weeksData[w][1],amount=w===1?5:w<=3?10:w<7?15:25;
 return [b.t,fullName(b.id),b.t+'. Read NCERT, recall three points and try '+amount+' questions.',others.length===1?fullName(others[0].id):'Chemistry + Physics',others.map(x=>fullName(x.id)+' — '+x.t).join(' • ')+'. Solve '+(w<=2?2:w<7?5:10)+' per subject.',n]
}

const first=[
 ['Cell theory','Read about cell theory','Open NCERT sections 8.1 and 8.2. Read for 10 minutes.','Recall three ideas','Close the book. What is a cell? Who proposed cell theory? What did Virchow add?',15],
 ['Two cell types','Compare the two cell types','Read about prokaryotic and eukaryotic cells.','Make a small table','Write two differences from memory, then check them.',20],
 ['Plant & animal cells','Look at the diagrams','Find three features in each type of cell.','Draw from memory','Sketch both cells and label three parts of each.',30],
 ['Cell membranes','Study the cell boundary','Read about membranes, cell walls and transport.','Explain osmosis','Use your own words and check with the book.',40],
 ['Cell organelles','Follow a protein','Trace its route from rough ER to the Golgi apparatus.','Recall each job','Name one function each of ER, Golgi and lysosomes.',40],
 ['Inside the cell','Study the structures','Review mitochondria, plastids, ribosomes and the nucleus.','Test your recall','Redraw a mitochondrion and label its folds.',60],
 ['Cell biology quiz','Take the 10-question quiz','Close your book and try the quiz in 15 minutes.','Review the answers','Check every guess and mistake against NCERT.',30]
];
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
Object.assign(paths,{
 today:'M3 4a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM14 4a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1zM3 15a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM14 15a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1z',
 plan:'M7 3v4M17 3v4M3 10h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M7 14h1m4 0h1m4 0h.2M7 17h1m4 0h1',
 chapters:paths.book,
 repeats:'M3 11a9 9 0 1 1 2.5 7.2M3 5v6h6m3-4v5l3 2',
 quiz:'M9 5H6a2 2 0 0 0-2 2v13q0 2 2 2h12q2 0 2-2V7a2 2 0 0 0-2-2h-3M9 3h6v4H9zM8 14l3 3 5-6',
 routine:'M3 6h3v3H3zm7 1.5h11M3 15h3v3H3zm7 1.5h11',
 wellbeing:paths.leaf,
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
 expand:'M4 9V4h5M15 4h5v5M4 15v5h5m6 0h5v-5',
 close:'M6 6l12 12M6 18 18 6',
 more:'M4 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0m7 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0m7 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
 target:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5m0 5 6-6h3l1-3-4 1z',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0zM16 16l5 5',
 spark:'M10 4Q11 13 19 13Q11 14 10 22Q9 14 2 13Q9 12 10 4M19 2v6m-3-3h6',
 time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
 chart:'M4 20h16M6 16V9m6 7V4m6 12v-5',
 verified:'M3 12l4 4L17 6m-5 9 2 2 7-8'
});
const titles={today:'Today',plan:'Study plan',chapters:'Chapters',repeats:'Repeat PYQs',quiz:'Cell quiz',routine:'Routine',wellbeing:'Body & mind'};
const navLink=(k,label=titles[k])=>`<a href="#${k}">${icon(k)}<span>${label}</span></a>`;
const brand='<a class="brand" href="#today"><img src="mark.svg" width="39" height="39" alt="">NEET <span>Restart</span></a>';
const booklet=`<a class="download" href="NEET-restart.pdf" download>${icon('download')} Starter PDF</a>`;
const sheet=document.getElementById('sheet');
const side=document.getElementById('side');
side.innerHTML=brand+`<nav class="sideNav" aria-label="Planner">
 <h3>Study</h3>${['today','plan','chapters'].map(k=>navLink(k)).join('')}
 <h3>Practice</h3>${navLink('repeats')+navLink('quiz')}
 <h3>Daily habits</h3>${navLink('wellbeing')+navLink('routine')}</nav>
 <div class="sideBase"><a href="#plan" class="targetBox" id="targetBox"></a>${booklet}</div>`;
document.getElementById('dock').innerHTML=navLink('today')+navLink('plan','Plan')+navLink('repeats','Practice')+navLink('wellbeing','Wellbeing')+`<button id="moreBtn" aria-label="More pages" aria-haspopup="dialog">${icon('more')}<span>More</span></button>`;
sheet.innerHTML=`<div class="row"><h2 id="sheetTitle">More pages</h2><button class="circle" aria-label="Close menu">${icon('close')}</button></div><nav class="sideNav" aria-label="More pages">${navLink('chapters')+navLink('quiz')+navLink('routine')}</nav><a class="targetBox" href="#plan" id="phoneTarget"></a>${booklet}`;
const moreBtn=document.getElementById('moreBtn');
moreBtn.onclick=()=>sheet.showModal();
sheet.addEventListener('click',e=>{if(e.target.closest('a,button')||e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)sheet.close()});
function updateTarget(){
 const count=Math.max(0,target()-dateNum());
 const text=`<small>${icon('target')} NEET UG 2027</small><strong>${count} <span>day${count===1?'':'s'} left</span></strong><span>${state.exam?'Target':'Estimate'} · ${dateLabel(target(),true)}</span>`;
 for(const k of ['targetBox','phoneTarget'])document.getElementById(k).innerHTML=text
}
let night=false;
try{night=localStorage.getItem('restart-display')==='night'}catch{}
function theme(){
 document.documentElement.dataset.display=night?'night':'light';
 const button=document.getElementById('display');
 button.innerHTML=icon(night?'sun':'moon');
 button.title='Switch to '+(night?'light':'dark')+' mode';
 button.setAttribute('aria-label',button.title)
}
function topBar(){
 updateTarget();
 const wd=new Date().toLocaleDateString('en-GB',{weekday:'long'});
 document.body.dataset.page=page;
 document.title=titles[page]+' · NEET Restart';
 document.getElementById('topbar').innerHTML=`${brand}<strong>${titles[page]}</strong><div class="flex"><span class="dateStamp">${icon('plan')} ${wd}, ${dateLabel(dateNum(),true)}</span><button class="circle" id="display"></button></div>`;
 document.getElementById('display').onclick=()=>{night=!night;theme();try{localStorage.setItem('restart-display',night?'night':'light')}catch{}};
 moreBtn.classList.toggle('active',['routine','quiz','chapters'].includes(page));theme()
}
function focusMode(on){
 document.body.classList.toggle('deepFocus',on);
 if(page!=='today')return;
 const b=document.getElementById('expand');
 if(!b)return;
 b.title=on?'Close focus view':'Open focus view';
 b.setAttribute('aria-label',b.title);
 b.innerHTML=icon(on?'close':'expand');
 if(on)document.querySelector('#controls .primary').focus();
 else b.focus({preventScroll:true})
}
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&document.body.classList.contains('deepFocus'))focusMode(false)
});
main.addEventListener('click',e=>{
 if(e.target.closest('#expand'))focusMode(!document.body.classList.contains('deepFocus'))
});
const searchBox=label=>`<label class="query">${icon('search')}<input type="search" aria-label="Search ${label}" placeholder="Search ${label}" autocomplete="off"></label><p class="noHits" role="status" hidden>No matches here. Clear the search or switch filters.</p>`;
main.addEventListener('input',e=>{
 if(e.target.type!=='search')return;
 const term=e.target.value.trim().toLowerCase(),items=main.querySelectorAll('.chlist>details');
 let count=0;
 for(const it of items){
  it.hidden=!it.querySelector('summary').textContent.toLowerCase().includes(term);
  if(!it.hidden)count++
 }
 main.querySelector('.noHits').hidden=!items.length||count>0
});

function checklist(){
 const a=lesson(day),m=walkMinutes(day);
 const tasks=[[a[1],a[2]],[a[3],a[4]],['Take a '+m+'-minute walk','After a meal, walk at an easy pace. Indoors counts too.'],['Wind down for bed','Put your phone away 30 minutes before sleep.']];
 const count=checks(day).filter(Boolean).length;
 return `<div class="row"><h2>${day===today()?'Today’s checklist':'Day '+(day%7+1)+' checklist'}</h2><span class="count" aria-live="polite">${count} of 4 done</span></div>
 <div class="track"><div style="width:${count*25}%"></div></div>
 ${tasks.map(([title,info],i)=>`<label class="task"><span class="tile v${i}">${icon(taskNames[i])}</span><span><b>${title}</b><small>${info}</small></span><input type="checkbox" data-check="${i}" ${checks(day)[i]?'checked':''}></label>`).join('')}
 ${day===6?'<a class="primary" href="#quiz">Open cell quiz</a>':''}
 <div class="tip easyTip">${icon('spark')}<span>${count===4?'All four done. Set out the next page and take a break.':'Mind bhatak raha hai? Start small.'}</span>${count===4?'':'<button class="text" data-do="short">Try 5 minutes</button>'}</div>`
}
function weekPanel(){
 let w=Math.floor(day/7);
 return `<div class="row"><div><h2>Week ${w+1}</h2><small class="range">${dateLabel(state.start+w*7)} – ${dateLabel(Math.min(state.start+w*7+6,target()-1))}</small></div><div class="flex">
 <button class="circle" data-day="${(w-1)*7}" aria-label="Previous week" ${!w?'disabled':''}>${icon('prev')}</button>
 <button class="circle" data-day="${(w+1)*7}" aria-label="Next week" ${(w+1)*7>=total()?'disabled':''}>${icon('next')}</button></div></div>
 ${Array.from({length:Math.min(7,total()-w*7)},(_,i)=>{
 let d=w*7+i,a=lesson(d),done=checks(d).every(Boolean);
 return `<button data-day="${d}" ${d===day?'aria-current="step"':''} class="day ${done?'done':''}"><span class="num">${done?icon('check'):new Date((state.start+d)*DAY).getUTCDate()}</span><span class="dayTopic">${a[0]}</span><small>${minutes(a[5])}</small></button>`}).join('')}
 ${day!==today()?'<div class="tip"><button class="text" data-do="back">Back to today</button><button class="text" data-do="set">Set as today</button></div>':''}`
}
function dashboard(){
 const a=lesson(day);
 main.innerHTML=`<section class="hero">
 <div class="eyebrow"><span class="dayTag">${icon('plan')} Week ${Math.floor(day/7)+1} · Day ${1+day%7}</span>${day===today()?'':dateLabel(state.start+day)}</div>
 <h1 class="${a[0].length>17?'long':''}">${a[0]}</h1>
 <div class="meta">${icon('book')}${day<7?'Biology <i></i> Class 11 <i></i> Chapter 8':'Daily goal <i></i> '+minutes(a[5])+' <i></i> '+(day===today()?'Today':'Preview')}</div>
 <div class="focusLine"><div class="timer" id="controls"></div><button class="circle" id="expand" title="Open focus view" aria-label="Open focus view">${icon('expand')}</button></div><p class="focusNote">${a[2]}</p></section>
 <div class="grid"><section id="tasks" class="panel">${checklist()}</section>
 <aside class="panel week">${weekPanel()}</aside></div>
 ${dailyLinks()}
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
const topicOrder=(a,b)=>yearsIn(drills[b][6])-yearsIn(drills[a][6])||drills[b][6].length-drills[a][6].length;
const dlist=drills.map((_,i)=>i).sort(topicOrder);
const subjectKeys=Object.keys(subjects);
const choice=(choices,selected,attr)=>`<div class="filters">${Object.entries(choices).map(([k,label])=>`<button data-${attr}="${k}" aria-pressed="${selected===k}">${label}</button>`).join('')}</div>`;
const chips=refs=>`<div class="refs">${refs.map(ref).join('')}</div>`;
let sub='b',grade='all',tier='study',group='b',practice='all',opened=-1,chapter='';
const annual=refs=>`<div class="annual">${Array.from({length:10},(_,i)=>`<div><small>${2017+i}</small><b>${refs.filter(([y])=>y===2017+i).length}</b></div>`).join('')}</div>`;
function sources(){
 return `<details class="panel source"><summary>How the ten papers were counted</summary>
 <p>One paper per year, 2017–2026. I counted 1,875 question entries in Lumi’s tagged paper indexes. The totals include optional printed questions in 2021–24 and exclude five dropped questions. Only the June 2026 re-exam is counted.</p>
 <p>The 81 chapter rows across the subject filters cover 1,733 entries. I set aside 142 entries from 14 older chapter tags outside this shortlist and split Thermodynamics by exam section. Class labels follow the usual NCERT sequence. Some units span classes, and the current syllabus can include parts of older chapters.</p>
 <p>In each subject, chapters appear in order of total question count, with the 2024–26 total as a tiebreaker. This plan also keeps prerequisites and shorter scoring topics. “Leave for later” is a time trade-off, not a prediction that a chapter will be absent.</p>
 <p>Repeated concepts are ranked by number of distinct papers, then total appearances. The solved drills are new examples for selected recurring concepts. Paper links open the original question entry in the index. Question numbering varies by booklet.</p>
 <p>${ext(base+'method','Lumi tagging method')} · ${ext('https://neet.nta.nic.in/document/syllabus-for-neet-ug-2026-examination/','2026 NTA syllabus')} · ${ext('https://neet.nta.nic.in/','Check 2027 notices')}</p>
 <div class="refs">${[178,180,180,180,200,199,199,200,180,179].map((n,i)=>ext(base+(2017+i),(2017+i)+' · '+n+' Q')).join('')}</div></details> 
`
}
const chapKeys=Object.keys(courses).sort((a,b)=>courses[b][2].length-courses[a][2].length||questionsSince(b,2024)-questionsSince(a,2024));
function chapters(){
 const eligible=chapKeys.filter(id=>id[0]===sub&&(grade==='all'||(grade==='xi'?11:12)===courses[id][1]));
 const active=eligible.filter(id=>assigned[id]);
 const visible=eligible.filter(id=>!!assigned[id]===(tier==='study'));
 const n=active.filter(id=>state.reviewed[id]).length;
 main.innerHTML=intro('2017–2026 · Ten papers','Chapters to cover','Start with Biology. Open any chapter for the yearly counts, study days and past questions.')+
 `<div class="stack"><section class="panel stack">${choice(subjects,sub,'subject')}
 <div class="row flex">${choice({all:'Both classes',xi:'Class 11',xii:'Class 12'},grade,'grade')}
 ${choice({study:'In the plan · '+active.length,skip:'Leave for later · '+(eligible.length-active.length)},tier,'tier')}</div>
 <div class="row"><h2>${subjects[sub]} · ${grade==='all'?'11 & 12':grade==='xi'?'11':'12'}</h2><span class="count">${n} / ${active.length} revised</span></div>
 <p>${tier==='study'?'Follow the week numbers for learning order. Foundation chapters help you handle later numericals and concepts.':'Defer these during your first pass. If a topic costs you marks in two mocks, move it into your next review block.'}</p>
 ${searchBox('chapters')}<div class="chlist">${visible.map(id=>{
 const [title,g,refs]=courses[id],list=assigned[id],slots=list?.filter(x=>x<total()&&entries(x).some(t=>t.id===id)),nt=questionsSince(id,2024);
 const related=dlist.filter(i=>drills[i][0]===id);
 return `<details id="chapter-${id}" ${id===chapter?'open':''}><summary><span><small>Class ${g} · ${list?'Week '+(1+Math.floor(list[0]/7))+(foundation.includes(id)?' · Foundation':''):'Extra time'}${state.reviewed[id]?' · Revised':''}</small><strong>${title}</strong></span><span class="freq">${refs.length} Q<small>${yearsIn(refs)} / 10 years</small></span></summary>
 <p>${nt} questions in 2024–26. Counts below include printed optional questions.</p>${annual(refs)}
 ${list?`<p><b>Study days</b></p><div class="refs">${slots.map(x=>`<button data-day="${x}">${dateLabel(state.start+x)} · ${entries(x).find(t=>t.id===id).t}</button>`).join('')||'Outside your current date range. Use a revision block.'}</div>`:`<p>${id==='p3'?'Rotation is frequent, but a full first pass needs more mechanics. Prioritise torque and standard moments after your core set.':id==='c10'?'Older p-block questions cover more detail than the current syllabus. Check the latest scope before studying.':'This chapter did not fit in the first pass. Try the newest question below before committing to a long lecture.'}</p>`}
 <details><summary>Past questions · ${refs.length}</summary>${chips(sample(id))}</details>
 <div class="flex">${related.length?`<button class="outline" data-open="${related[0]}">Try a related question</button>`:''}<button class="text" data-revise="${id}">${state.reviewed[id]?'Undo revision':'Mark revised'}</button></div></details>`
 }).join('')||'<p>No chapters here. Select both classes to see more.</p>'}</div></section>${sources()}</div>`;
 chapter=''
}
function card(i){
 const [id,name,prompt,choices,answer,reason,refs]=drills[i],a=state.drill[i],marked=a!=null;
 return `<details class="drill" id="drill-${i}" ${opened===i?'open':''}><summary><span><small>Class ${courses[id][1]} · ${courses[id][0]}</small><strong>${name} ${marked?a===answer?'✓':'· Retry':''}</strong></span><span class="freq">${yearsIn(refs)} / 10<small>${refs.length} questions</small></span></summary>
 <h3>${prompt}</h3>${choices.map((v,k)=>`<button data-pick="${i}-${k}" class="answer ${marked?(k===answer?'ok':a===k?'no':''):''}" ${marked?'disabled':''}><b>${'ABCD'[k]}</b>${v}</button>`).join('')}
 ${marked?`<div class="tip" role="status"><b>${a===answer?'Correct':'Answer · '+'ABCD'[answer]}</b>${reason}</div><button class="text" data-again="${i}">Retry this question</button>`:''}
 <p>Same concept in past papers</p>${chips(refs)}</details>`
}
function repeats(){
 const all=dlist.filter(i=>drills[i][0][0]===group);
 const list=all.filter(i=>practice==='all'||(practice==='new'?state.drill[i]==null:state.drill[i]!=null&&state.drill[i]!==drills[i][4]));
 main.innerHTML=intro('Previous year questions · 2017–2026','Repeated concepts','Try an original question, then open the linked PYQs. The count shows years the idea appeared, not identical wording.')+
 `<div class="stack"><section class="panel stack">${choice(Object.fromEntries(subjectKeys.map(k=>[k,subjects[k]+' · '+drills.filter(x=>x[0][0]===k).length])),group,'group')}
 <div class="flex row">${choice({all:'All',new:'Untried',wrong:'Mistakes'},practice,'practice')}<span class="count" id="score">${all.filter(i=>drills[i][4]===state.drill[i]).length} / ${all.length} correct</span></div>
 ${searchBox('concepts')}<div class="chlist">${list.map(card).join('')||'<p>No questions in this filter. Choose All to practise again.</p>'}</div>
 <a href="#quiz">Take the original 10-question cell quiz</a></section>${sources()}</div>`;
 if(opened>=0){document.getElementById('drill-'+opened)?.scrollIntoView({block:'start'});opened=-1}
}
function plan(){
 const w=Math.floor(today()/7);
 main.innerHTML=intro('NEET UG 2027',total()+' study days',dateLabel(state.start,true)+' to '+dateLabel(target()-1,true)+' · Biology gets the largest study block.')+
 `<div class="grid"><section class="panel"><h2>${icon('plan')}Daily schedule</h2>
 ${Array.from({length:Math.ceil(total()/7)},(_,i)=>{
 const len=Math.min(7,total()-i*7),start=state.start+i*7;
 return `<details ${w===i?'open':''}><summary>Week ${i+1} · ${total()-i*7<=4?'Final revision':weeksData[i]?.[0]||mockThemes[(i-13)%4]}</summary>
 <p>${dateLabel(start)} – ${dateLabel(start+len-1)}</p>${Array.from({length:len},(_,j)=>{
 const n=i*7+j;
 return `<button class="day" data-day="${n}" ${n===today()?'aria-current="step"':''}><span class="num">${j+1}</span>${lesson(n)[0]}<small>${minutes(lesson(n)[5])}</small></button>`}).join('')}</details>`
 }).join('')}</section>
 <aside class="stack"><section class="panel"><h2>${icon('target')}Target date</h2><p>${dateLabel(target(),true)} · ${state.exam?'Your chosen date':'Planning estimate'}. Verify the official date with ${ext('https://neet.nta.nic.in/','NTA')}.</p>
 <form id="dateform"><label>Exam date<input type="date" name="exam" value="${state.exam||'2027-05-02'}" min="${new Date((Math.max(dateNum(),state.start)+1)*DAY).toISOString().slice(0,10)}" max="2027-12-31" required></label><button class="outline">Update plan</button></form><p>The last four study days are reserved for revision. An earlier exam shortens the plan. A later one adds review days.</p></section>
 <section class="panel"><h2>${icon('spark')}Keep it manageable</h2><p>Before the first game, do five minutes of NCERT. Say one fact in Hinglish. If your attention wanders, return to the last line you understood.</p><p>Daily times are goals. Split longer days into 25-minute blocks with breaks. Keep about 60% for Biology, then share the rest between Chemistry and Physics.</p><p><a href="#chapters">See your priority chapters</a> · <a href="#repeats">Try repeated concepts</a></p></section>
 <section class="panel"><h2>${icon('chart')}Track your mocks</h2><p>350 is a working target. A possible split is 240 Biology, 70 Chemistry and 40 Physics. Check progress using full papers.</p>
 <form id="mockform">${subjectKeys.map(k=>`<label>${subjects[k]}<input type="number" name="${k}" required min="-${k==='b'?90:45}" max="${k==='b'?360:180}"></label>`).join('')}<button class="outline">Save mock</button></form>
 ${Object.entries(state.testLog).reverse().map(([id,s],j)=>`<p>${dateLabel(s.date)} · <b>${s.b+s.c+s.p} / 720</b> · Bio ${s.b}, Chem ${s.c}, Phy ${s.p} <button class="text" data-remove="${id}">Remove</button></p>`).join('')}</section>
 <section class="panel resources"><h2>${icon('book')}Practice material</h2>${Object.values(subjects).map(s=>ext('https://questions.examside.com/past-years/medical/neet/'+s.toLowerCase(),s+' · ExamSIDE')).join('')}<a href="NEET-restart.pdf" download>Original starter workbook</a><p>Use the online schedule for updated chapters. The starter PDF includes the earlier outline.</p></section></aside></div>`
}
function dailyLinks(){
 const ids=entries(day).map(x=>x.id),i=dlist.find(k=>ids.includes(drills[k][0])&&state.drill[k]!==drills[k][4])??dlist.find(k=>ids.includes(drills[k][0]));
 return `<div class="panel more"><h2>${icon("book")}${ids.length?'Chapter practice':'Revision practice'}</h2><p>${day<3?'Before your first game, start with just five minutes. Read one paragraph and explain it aloud in Hinglish.':'Try a question before checking the solution. Write one line about each error and retry it in two days.'}</p>
 <div class="refs">${ids.map(id=>`<button data-course="${id}">${fullName(id)}</button>`).join('')||'<a href="#chapters">Review chapter list</a>'}</div>
 ${i!=null?`<button class="outline" data-open="${i}">Practise · ${drills[i][1]}</button>`:'<a href="#repeats">Review repeated concepts</a>'}
 ${day>=91&&(day%7===0)&&total()-day>6?`<p>${ext(base+(2025-((Math.floor(day/7)-13)%9)),'Open indexed paper')} · <a href="#plan">Log a mock</a></p>`:''}</div>`
}
main.addEventListener('submit',e=>{
 e.preventDefault();const f=new FormData(e.target);
 if(e.target.id==='dateform'){state.exam=f.get('exam');day=today()}
 if(e.target.id==='mockform')state.testLog[Date.now()]={date:dateNum(),b:+f.get('b'),c:+f.get('c'),p:+f.get('p')};
 save();updateTarget();plan()
});
main.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;
 const a=el.dataset;
 if(a.subject){sub=a.subject;chapters()}
 if(a.grade){grade=a.grade;chapters()}
 if(a.tier){tier=a.tier;chapters()}
 if(a.revise){chapter=a.revise;state.reviewed[chapter]=!state.reviewed[chapter];save();chapters();document.getElementById('chapter-'+a.revise).scrollIntoView({block:'center'})}
 if(a.group){group=a.group;practice='all';repeats()}
 if(a.practice){practice=a.practice;repeats()}
 if(a.open!=null){opened=+a.open;group=drills[opened][0][0];practice='all';location.hash='repeats'}
 if(a.course){chapter=a.course;sub=chapter[0];grade='all';tier='study';location.hash='chapters'}
 if(a.pick||a.again!=null){
 const [i,k]=(a.pick??a.again).split('-').map(Number);
 if(a.pick)state.drill[i]=k;else delete state.drill[i];save();opened=i;
 const old=document.getElementById('drill-'+i);old.outerHTML=card(i);opened=-1;
 const all=dlist.filter(j=>drills[j][0][0]===group);
 document.querySelector('#score').textContent=all.filter(j=>drills[j][4]===state.drill[j]).length+' / '+all.length+' correct'
 }
 if(a.remove){delete state.testLog[a.remove];save();updateTarget();plan()}
})

// Wellbeing is keyed by local calendar date. Study rescheduling leaves these records in place.
const health=state.wellbeing??={days:{},wake:'08:30',first:dateNum()};
const wellDay=(n=dateNum())=>health.days[n]??{};
const logDay=()=>health.days[dateNum()]??={};
const stageFor=n=>Math.min(3,Math.max(0,Math.floor((n-health.first)/7)));
const walkMinutes=d=>wellDay(state.start+d).easy?5:[10,15,20,25][stageFor(state.start+d)];
const wellnessNames=['walk','bed','focus','reset','strength'];
const strengthDay=n=>stageFor(n)>0&&[1,4].includes((n-health.first)%7)&&!wellDay(n).easy;
function done(n,key){
 const d=n-state.start;
 if((key==='walk'||key==='bed')&&d>=0&&d<total()&&state.checks[d])return !!checks(d)[key==='walk'?2:3];
 return !!wellDay(n)[key]
}
function tickWell(k,val){
 logDay()[k]=val;
 const d=dateNum()-state.start;
 if((k==='walk'||k==='bed')&&d>=0&&d<total()){
  const v=checks(d);v[k==='walk'?2:3]=val;state.checks[d]=v
 }
 save()
}
function clockTime(n){
 const m=(n+1440)%1440;
 return ((Math.floor(m/60)+11)%12+1)+':'+pad(m%60)+(m>=720?' pm':' am')
}
function sleepTimes(){
 const [h,m]=health.wake.split(':').map(Number),wake=h*60+m;
 return `<div class="nightTimes"><span>Phone away<b>${clockTime(wake-570)}</b></span><span>Lights out<b>${clockTime(wake-540)}</b></span><span>Wake up<b>${clockTime(wake)}</b></span></div>`
}
function wellRow(k,title,info,v=0){
 return `<label class="task"><span class="tile v${v}">${icon(({walk:'walk',strength:'strength',reset:'leaf',focus:'book',bed:'moon'})[k])}</span><span><b>${title}</b><small>${info}</small></span><input type="checkbox" data-habit="${k}" ${done(dateNum(),k)?'checked':''}></label>`
}
function recentWeek(){
 const days=Array.from({length:7},(_,i)=>dateNum()-6+i);
 const active=days.filter(n=>wellnessNames.some(k=>done(n,k))).length;
 return `<div class="row"><h2>${icon('chart')}Last seven days</h2><span class="count">${active} active</span></div>
 <div class="spark">${days.map(n=>{
 const count=wellnessNames.filter(k=>done(n,k)).length;
 return `<div class="${n===dateNum()?'thisDay':''}"><small>${new Date(n*DAY).toLocaleDateString('en-GB',{weekday:'short',timeZone:'UTC'})}</small><span class="barChart"><span style="height:${count*20}%"></span></span><b class="${count?'marked':''}" aria-label="${dateLabel(n)} · ${count} completed">${count||'–'}</b></div>`}).join('')}</div>
 <p>Each number is a count of habits you completed. A single check counts as an active day.</p>`
}
const senses=[
 ['5 things you see','Look away from the screen. Name five shapes or colours around you.'],
 ['4 things you feel','Notice four points of contact, like your feet on the floor or a sleeve on your wrist.'],
 ['3 sounds you hear','Listen for three sounds. Try one close by and one farther away.'],
 ['2 scents you notice','Notice two scents or think of two familiar smells.'],
 ['1 taste you notice','Notice a taste or take a small sip of water.']
];
let sense=-1;
function sensePanel(){
 if(sense<0)return `<p>Mind bhatak raha hai? Pause the lecture and bring your attention back to the room.</p><button class="outline" data-well="begin">${icon('leaf')} Start 5–4–3–2–1</button>`;
 if(sense===5)return `<p role="status">Done. Pick one small next step, like reading the next two lines of NCERT.</p><div class="flex"><a href="#today" class="button primary">Back to study</a><button class="text" data-well="begin">Repeat</button></div>`;
 return `<div class="senseStep" aria-live="polite"><small>Step ${sense+1} of 5</small><h3>${senses[sense][0]}</h3><p>${senses[sense][1]}</p></div><div class="flex"><button class="primary" data-well="continue">${sense===4?'Finish':'Next sense'}</button><button class="text" data-well="exit">Stop</button></div>`
}
function dayHabits(){
 const n=dateNum(),light=wellDay().easy,strength=strengthDay(n);
 return light?['walk','reset']:['walk',...(strength?['strength']:[]),'focus','reset','bed']
}
function wellStatus(){
 const habits=dayHabits(),count=habits.filter(k=>done(dateNum(),k)).length;
 return `<span>${count} of ${habits.length} done</span><div class="track"><div style="width:${100*count/habits.length}%"></div></div>`
}
function updateWellStatus(){
 document.querySelector('#wellStatus').innerHTML=wellStatus();
 document.querySelector('#recentWeek').innerHTML=recentWeek();
}
function wellbeing(){
 const n=dateNum(),w=stageFor(n),easy=wellDay().easy,train=strengthDay(n),reps=[5,5,6,8][w];
 const title=train?'Strength day':'Easy movement';
 main.innerHTML=`<div id="well">
 <section class="hero morning">
 <div class="eyebrow"><span class="dayTag">${icon('leaf')} ${easy?'Light day':title}</span></div>
 <h1>Body &amp; mind</h1>
 <div class="meta">${easy?'A short walk and a moment to reset.':'Start with a walk and a moment to reset.'}</div>
 <div id="wellStatus" role="status">${wellStatus()}</div>
 <button class="outline" data-well="light" aria-pressed="${!!easy}">${icon('leaf')} ${easy?'Show full day':'Try a lighter day'}</button></section>
 <div class="wellGrid">
 <section class="panel">
 <div class="row"><h2>${icon('strength')}Move your body</h2><span class="count">${train?'Walk + strength':'Walk'}</span></div>
 ${wellRow('walk','Walk for '+walkMinutes(n-state.start)+' minutes',easy?'A slow walk indoors counts. Rest if you need to.':'After a meal, go at a pace where you can talk. Two shorter walks count too.',2)}
 ${train?wellRow('strength','Try one gentle round','Do up to '+reps+' of each move below. Rest between moves. Skip any that hurt.'):''}
 <details ${train?'open':''}><summary>Home strength routine</summary>
 <p>Walk gently to warm up. Use a stable chair without wheels against a wall. Start with one round of up to ${reps} each.</p>
 <ol><li><b>Chair stands.</b> Feet flat, lean forward a little, stand up slowly and sit back down with control. Use your hands if needed.</li>
 <li><b>Wall push-ups.</b> Place hands against a wall at chest height. Keep your body straight, slowly bend your elbows and press back.</li>
 <li><b>Calf raises.</b> Hold the chair back for balance. Lift both heels slowly, pause and lower them.</li></ol>
 <p>Keep breathing. Stop if you feel pain or dizziness. ${ext('https://www.nhs.uk/live-well/exercise/strength-exercises/','See NHS exercise pictures')}</p></details>
 <details><summary>How to build up over four weeks</summary>
 <p>These are optional goals. Stay with the shorter walk if that feels better.</p>
 ${[10,15,20,25].map((m,i)=>`<div class="buildWeek ${i===w?'current':''}"><b>${i===3?'Week 4+':'Week '+(i+1)}</b><span>${m} min walk · ${i?'up to '+[0,5,6,8][i]+' reps':'no strength yet'}</span></div>`).join('')}
 <p>From week two, try strength on days 2 and 5 each week. Other days are for gentle walking or rest. No catching up missed workouts.</p></details>
 <details><summary>Food and study breaks</summary><p>Keep water near your desk. Pause between study blocks to stretch or move around. Eat regular meals. A simple option is dal, rice or roti, vegetables and curd, with fruit as a snack.</p></details>
 </section>
 <section class="panel"><div class="row"><h2>${icon('leaf')}Clear your mind</h2><span class="count lavender">Focus</span></div>
 ${!easy?wellRow('focus','Five minutes before gaming','Before your first match or reel, open the book. Read a paragraph and explain one idea in Hinglish.',1):''}
 ${wellRow('reset',easy?'Notice three things around you':'Try a grounding exercise',easy?'Look up. Say one thing you see, hear and feel. That’s enough.':'Take your time. You can use the guided steps or practise away from the phone.')}
 <div class="senseBox" id="senseBox">${sensePanel()}</div>
 <details><summary>When thoughts keep looping</summary><p>Use paper. Write down what’s bothering you, one action you can take tomorrow and when you’ll do it. Then close the notebook.</p><p>If worry or trouble sleeping keeps affecting your day, talk with someone you trust, a counsellor or a doctor.</p></details>
 <details><summary>Explore an interest without pressure</summary><p>Try a 30-second private explanation of a Biology diagram one day and a six-frame flipbook another day. Ask yourself which part you’d enjoy practising again without posting it.</p></details>
 </section>
 </div>
 <div class="wellGrid">
 <section class="panel"><h2>${icon('moon')}Sleep and screens</h2>
 ${easy?'<p>Keep the evening gentle. The rest is optional today.</p>':wellRow('bed','Leave your phone away from bed','Finish the last match before your wind-down time. Put out tomorrow’s book.',3)}
 <label class="wake">Choose a realistic wake time<input type="time" id="wake" value="${health.wake}"></label>
 <div id="times">${sleepTimes()}</div>
 <p>This allows nine hours for sleep. Start near your usual wake time, then adjust gradually. No alarm is set.</p>
 <details><summary>Reduce scrolling and gaming gradually</summary><p>Start by finishing 30 minutes earlier than usual this week. Set an end alarm before you play, skip the next match when it rings and take a short walk. Gaming is part of your total screen time.</p>
 <p>Use the last 30 minutes before bed for something off-screen. After a difficult night, protect sleep and choose a lighter day instead of cramming.</p></details>
 </section>
 <section class="panel" id="recentWeek">${recentWeek()}</section></div>
 <div class="tip">Checks and wake time stay in this browser. Walking and bedtime are shared with Today. <a href="#today">Open today’s plan</a></div>
 <details class="panel source"><summary>Guidance and sources</summary><p>${ext('https://www.nhs.uk/live-well/exercise/strength-exercises/','NHS strength exercises')} · ${ext('https://www.cdc.gov/healthy-weight-growth/physical-activity/getting-started.html','CDC on starting slowly')} · ${ext('https://www.cdc.gov/sleep/about/index.html','CDC sleep habits')} · ${ext('https://uhmeded.uhcw.nhs.uk/Portals/0/AssetUploads/PH%20EBook%20Final.pdf?ver=Xiyn8htVlGJmtpdfZVTyjg%3D%3D#page=31','NHS grounding guide')}</p></details>
 </div>`;
 document.querySelector('#well').onchange=e=>{
  if(n!==dateNum())return wellbeing();
  if(e.target.id==='wake'){
   if(!e.target.value){e.target.value=health.wake;return}
   health.wake=e.target.value;save();document.querySelector('#times').innerHTML=sleepTimes()
  }
  if(e.target.dataset.habit){tickWell(e.target.dataset.habit,e.target.checked);updateWellStatus()}
 };
 document.querySelector('#well').onclick=e=>{
  const action=e.target.closest('button')?.dataset.well;if(!action)return;
  if(n!==dateNum())return wellbeing();
  if(action==='light'){logDay().easy=!easy;save();sense=-1;wellbeing();document.querySelector('[data-well="light"]').focus({preventScroll:true});return}
  sense=action==='begin'?0:action==='exit'?-1:Math.min(5,sense+1);
  if(sense===5){tickWell('reset',true);document.querySelector('[data-habit="reset"]').checked=true;updateWellStatus()}
  const box=document.querySelector('#senseBox');box.innerHTML=sensePanel();
  box.querySelector('button,a')?.focus({preventScroll:true})
 }
}

function routine(){
 const parts=[
 ['Morning','Before opening a game or short videos, have breakfast and open NCERT. If you woke up late, start from here anyway.'],
 ['First seven days','Aim for five starts. End the last game 30 minutes earlier than usual. Keep short videos closed until after the first block. If a day goes badly, restart with five minutes.'],
 ['First study block','Read for five minutes. Close the book and explain one idea in your own words. If your mind wanders, touch the last line you remember and read the next sentence aloud.'],
 ['When a topic feels confusing','Try a short Hinglish lecture on that one idea. Pause after a few minutes and say it back. Write the key words in English as they appear in NCERT.'],
 ['After a meal','Walk for 10 minutes at a comfortable pace. Build up gradually. Keep meals and breaks regular.'],
 ['Free time','Keep a planned time for entertainment. Pick an end time before you start and avoid starting another match near it. Try ending 30 minutes earlier than usual.'],
 ['Before bed','Leave your phone away from bed for the last 30 minutes. Write down one thing you learned, one worry and your first task tomorrow. Aim for a regular wake time and enough sleep.']
 ];
 main.innerHTML=intro('Everyday habits','A flexible routine','Follow the order even when your day starts late.')+'<a class="button outline" href="#wellbeing">Open Body &amp; mind</a>'+`<div class="grid"><section class="panel stack rhythm">${parts.map(([a,b])=>`<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</section>
 <aside class="stack"><section class="panel"><h2>On a difficult day</h2><p>Open the book for five minutes. Answer one question and count that as studying. Continue tomorrow without doubling your workload.</p></section>
 <section class="panel"><h2>Sunday check-in</h2><p>How many days did you study? What was the easiest moment to begin? Choose one change for the week ahead.</p><p>To move the schedule, open a day and choose “Set as today”. Your checkmarks stay in place. The exam target stays fixed, so moving the start can shorten the plan.</p></section>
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
 const pages={today:dashboard,plan,quiz,routine,chapters,repeats,wellbeing};
 page=location.hash.slice(1);if(!Object.hasOwn(pages,page))page='today';
 document.querySelectorAll('nav a,.healthLink').forEach(el=>{if(el.hash==='#'+page)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
 document.body.classList.remove('deepFocus');topBar();const anchor=chapter;pages[page]();if(page==='chapters'&&anchor){document.getElementById('chapter-'+anchor)?.scrollIntoView({block:'center'})}else if(page!=='repeats'||!main.querySelector('.drill[open]'))window.scrollTo(0,0)
}
function showDay(d){
 day=d;if(location.hash!=='#today')location.hash='today';else render()
}
main.addEventListener('change',e=>{
 const i=e.target.dataset.check;if(i==null)return;
 const v=checks(day);v[i]=e.target.checked;state.checks[day]=v;
 if(day===today()&&state.start+day===dateNum()&&+i>=2)logDay()[+i===2?'walk':'bed']=v[i];
 save();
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
 case 'set':if(dateNum()<target()){state.start=dateNum()-day;save();day=today()}return render();
 default:return;
 }
 save();document.querySelector('#finished')?.remove();controls()
});
document.querySelectorAll('a[href="#today"]').forEach(a=>a.addEventListener('click',()=>{day=today();if(page==='today')render()}));
window.addEventListener('hashchange',render);
render();
