const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'../../index.html'),'utf8');
const rulesStart=html.indexOf('const DEFAULT_RIR = 2;'),rulesEnd=html.indexOf('const OPTIONAL_EXTRA_SET_IDS=',rulesStart);
const loggerStart=html.indexOf('function exerciseMarked(x,r){'),loggerEnd=html.indexOf('/* --------------------- temporizador e progressão',loggerStart);
assert(rulesStart>0&&rulesEnd>rulesStart&&loggerStart>rulesEnd&&loggerEnd>loggerStart);
const React={Fragment:'fragment',createElement:(type,props,...children)=>({type,props:props||{},children})};
const ctx={React,useEffect:()=>{},isDecisionExcludedExercise:x=>!!(x.noDecision||x.noLog),isNoLogExercise:x=>!!x.noLog,
 isTimeCutCandidate:()=>false,isOptionalSetCandidate:()=>false,isUnilateralExercise:()=>false,
 parseActualRepsBySet:v=>Array.isArray(v)?v:String(v||'').split(/[, /]+/).filter(Boolean).map(Number),
 progressionTip:()=>({k:'ok',text:'Regista as séries.'}),repsLbl:x=>String(x.reps),fmtNum:String,normDecInput:x=>x,
 I:()=>{},RirChips:()=>{},window:{},console};
vm.createContext(ctx);
vm.runInContext(html.slice(rulesStart,rulesEnd)+'\nthis.targets=rirTargetsFor;this.rirLabel=rirLabel;this.rirInstruction=rirInstruction;this.rirOf=rirOf;',ctx);
vm.runInContext(html.slice(loggerStart,loggerEnd),ctx);
const anchor={exerciseId:'bench',name:'Barbell Bench Press',anchor:true,sets:3,reps:5,repsMax:8,weight:50};
const secondary={exerciseId:'row',name:'Seated Cable Row',sets:3,reps:8,repsMax:10,weight:35};
const isolation={exerciseId:'lateral',name:'DB Lateral Raise',sets:3,reps:12,repsMax:15,weight:8};
const aux={...isolation,exerciseId:'fly-extra',name:'Extra Cable Fly',noDecision:true};
const noLog={...isolation,exerciseId:'warmup',name:'Aquecimento',noLog:true};
const ex=[anchor,secondary,isolation,aux,noLog];
const findAll=(node,accept)=>Array.isArray(node)?node.flatMap(n=>findAll(n,accept)):node&&typeof node==='object'?[
 ...(accept(node)?[node]:[]),...(node.children||[]).flatMap(n=>findAll(n,accept))]:[];
function render({week=2,recovery=false,firstReturnDay=false,items=ex,today=null}={}){
 const hooks=[];let cursor=0;
 ctx.useState=initial=>{let i=cursor++;if(!(i in hooks))hooks[i]=recovery&&i===2?true:typeof initial==='function'?initial():initial;return [hooks[i],()=>{}]};
 ctx.useRef=initial=>{let i=cursor++;if(!(i in hooks))hooks[i]={current:initial};return hooks[i]};
 return ctx.WorkoutLogger({history:[],exercises:items,onSave:()=>{},loggedSelected:!!today,sessionDate:'2027-02-16',canSave:true,today,cycleWeek:week,globalWeek:week,cycleStart:'2027-02-15',dayIdx:0,firstReturnDay});
}
const labels=tree=>findAll(tree,n=>typeof n.props?.className==='string'&&n.props.className.includes('log-entry')).map(row=>findAll(row,n=>n.props?.className==='log-target')[0]?.children[0]);
for(const week of [1,8]) assert.deepEqual(labels(render({week})),['RIR alvo 3','RIR alvo 3','RIR alvo 3','RIR alvo 3','RIR não aplicável'],`fase ${week}`);
for(const week of [2,3,4,5,6,7]) assert.deepEqual(labels(render({week})),['RIR alvo 1–2','RIR alvo 0–1','RIR alvo 0','RIR alvo 0','RIR não aplicável'],`fase ${week}`);
assert.deepEqual(labels(render({week:6,recovery:true})),['RIR alvo 3','RIR alvo 3','RIR alvo 3','RIR alvo 3','RIR não aplicável'],'sono baixo');
assert.deepEqual(labels(render({week:6,firstReturnDay:true})).slice(0,3),['RIR alvo 3','RIR alvo 0–1','RIR alvo 0'],'regresso só âncora');
assert.deepEqual(labels(render({week:6,items:[{...anchor,pauseRecalibration:true},secondary]})),['RIR alvo 3','RIR alvo 0–1'],'pausa longa apenas primeira sessão da âncora');
assert.deepEqual(labels(render({week:6,items:[anchor,{...secondary,calibrationPending:true},isolation]})),['RIR alvo 1–2','RIR alvo 3','RIR alvo 0'],'troca só calibra exercício novo');
assert.deepEqual(labels(render({week:6,items:[anchor,secondary],today:{ex:[{exerciseId:'row',calibrationSession:true}]}})),['RIR alvo 1–2','RIR alvo 3'],'sessão de calibração guardada');
const tree=render({week:8});const panel=findAll(tree,n=>n.props?.className==='evf-exercise-target')[0];
assert(panel,'alvo detalhado disponível ao abrir');assert.match(panel.children[1].children.join(""),/RIR alvo 3 na última série/);
assert.match(html,/"RIR real · última série"/,'campo do RIR real permanece distinto');
console.log('RIR alvo em todas as fases/exercícios; sono, pausa, calibração isolada, auxiliar e sem registo.');
