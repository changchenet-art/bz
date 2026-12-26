/* 데이터 모델·업무 규칙. 서버(PHP+MariaDB) 구축 시 이 파일의 함수가 API로 옮겨간다. */
const KEY='ccn-op-v1';
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const toD=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const addD=(s,n)=>{const d=toD(s);d.setDate(d.getDate()+n);return ymd(d)};
const today=()=>ymd(new Date());
const nowT=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
const dow=s=>'일월화수목금토'[toD(s).getDay()];
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const sum=(a,f)=>a.reduce((t,x)=>t+f(x),0);
const QS=['전반적 만족도','교육 내용','강사 진행','시설·교구','재참여 의향'];

function seed(){
  let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647, ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
  const P=[
    {id:'P1',name:'바다거북의 여행',target:'유아·초등 저학년',place:'체험실 1',mins:50,pre:14,walk:6,teacher:'강사 A',on:true},
    {id:'P2',name:'갯벌 생물 관찰',target:'초등 전 학년',place:'체험실 2',mins:50,pre:12,walk:8,teacher:'강사 B',on:true},
    {id:'P3',name:'기후변화 실험실',target:'초등 고학년·중등',place:'실험실',mins:60,pre:10,walk:6,teacher:'강사 C',on:true},
    {id:'P4',name:'플라스틱 없는 바다',target:'가족',place:'체험실 1',mins:50,pre:12,walk:8,teacher:'강사 A',on:true}];
  const slots=[['10:00','P1'],['11:00','P2'],['13:30','P3'],['15:00','P4'],['16:00','P1']];
  const T=today(),S=[],A=[],V=[];
  const txt=['아이가 직접 만져 볼 수 있어 좋았습니다.','설명이 쉬워서 이해하기 좋았어요.','체험 시간이 조금 더 길면 좋겠습니다.','집에서도 분리배출을 실천해 보겠습니다.','대기 순번 안내가 편리했습니다.'];
  const mk=(date,t,pid)=>{const p=P.find(x=>x.id===pid);return{id:'S'+date.replace(/-/g,'')+t.replace(':',''),date,time:t,pid,pre:p.pre,walk:p.walk,teacher:p.teacher,closed:false}};
  for(let i=75;i>0;i--){const d=addD(T,-i);if(toD(d).getDay()===1)continue;
    for(const[t,pid]of slots){if(rnd()<.18)continue;const s=mk(d,t,pid);
      const pre=ri(s.pre-4,s.pre),absent=ri(0,3),walk=ri(2,s.walk),wait=ri(0,7),win=Math.min(wait,absent);
      s.closed=true;s.agg={pre,walk,wait,win,absent,att:pre-absent+walk+win};s.log={content:'계획된 교육안에 따라 운영',note:'',by:s.teacher};S.push(s);
      const n=ri(1,4);for(let k=0;k<n;k++)V.push({pid,date:d,q:QS.map(()=>rnd()<.62?5:rnd()<.72?4:3),text:rnd()<.12?txt[ri(0,4)]:''});}}
  let no=1;const sur='김이박최정강조윤장임',giv=['하늘','바다','누리','가람','다온','한결','새봄','나래','이든','라온'];
  const add=(s,type,n,st,x={})=>A.push({id:'A'+no,sid:s.id,name:sur[ri(0,9)]+giv[ri(0,9)],phone:'010-0000-'+pad(ri(10,99))+pad(no++%100),n,type,st,att:'',at:T+' 09:'+pad(no%60),...x});
  const plan=[[14,6,3],[12,8,9],[10,5,0],[9,2,0],[7,0,0]];
  slots.forEach(([t,pid],i)=>{const s=mk(T,t,pid);S.push(s);const[a,b,w]=plan[i];
    const fill=(tot,type)=>{let left=tot,k=0;while(left>0){const n=Math.min(left,ri(1,3));add(s,type,n,'확정',i===0?{att:type==='사전'&&k===1?'결석':'출석'}:i===1&&type==='현장'?{att:'출석'}:i===1&&k<2?{att:'출석'}:{});left-=n;k++}};
    fill(a,'사전');fill(b,'현장');let k=1;while(sum(A.filter(x=>x.sid===s.id&&x.w),x=>x.n)<w)add(s,'현장',ri(1,2),'대기',{w:k++});
    if(i===0){s.closed=true;const w1=A.find(x=>x.sid===s.id&&x.w===1);if(w1&&w1.n<=1){w1.st='확정';w1.att='출석';w1.win=true}
      A.filter(x=>x.sid===s.id&&x.st==='대기').forEach(x=>x.st='미응답');s.log={content:'바다거북 이동 경로 보드 활동, 서식지 카드 만들기',note:'서식지 카드 여분 보충 필요',by:'강사 A'};}
  });
  for(let k=0;k<6;k++)V.push({pid:'P1',date:T,q:[5,5,ri(4,5),ri(3,5),5],text:k?'':txt[0]});
  slots.forEach(([t,pid])=>S.push(mk(addD(T,1),t,pid)));
  return{v:1,P,S,A,V,notes:{},q:[],set:{site:'상설 교육시설(예시)',ratio:100,url:'https://example.com/operation/',sheet:'',mask:true}};
}
let D;try{D=JSON.parse(localStorage.getItem(KEY))}catch{}if(!D||D.v!==1)D=seed();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch{}};
const queue=(tab,msg)=>{D.q.unshift({at:today()+' '+nowT(),tab,msg,ok:false});D.q.length>200&&D.q.pop();save()};

const prog=id=>D.P.find(p=>p.id===id)||{name:'삭제된 프로그램',target:'',place:'',mins:0};
const ses=id=>D.S.find(s=>s.id===id);
const apps=sid=>D.A.filter(a=>a.sid===sid);
const onDay=d=>D.S.filter(s=>s.date===d).sort((a,b)=>a.time.localeCompare(b.time));

/* 좌석 계산. 확정정원 = 사전 + 현장, 대기정원 = 확정정원 × 비율(기본 100%).
   출석 마감 전에는 사전석을 비워 두고, 마감하면 남은 자리 전부를 대기자에게 연다. */
function seats(s){
  const a=apps(s.id),live=a.filter(x=>x.st==='확정'&&x.att!=='결석'),P=x=>x.n;
  const cap=s.pre+s.walk,maxW=Math.round(cap*D.set.ratio/100);
  const pre=sum(live.filter(x=>x.type==='사전'),P),walk=sum(live.filter(x=>x.type==='현장'),P);
  const called=sum(a.filter(x=>x.st==='호출'),P),wait=sum(a.filter(x=>x.st==='대기'),P);
  const free=Math.max(0,s.closed?cap-pre-walk-called:Math.min(s.walk-walk-called,cap-pre-walk-called));
  return{cap,maxW,pre,walk,called,wait,free,preFree:Math.max(0,s.pre-pre),waitFree:Math.max(0,maxW-wait-called)};
}
/* 신청 1건 배정: 확정 → 대기 → 마감 */
function place(s,o){
  const q=seats(s),a={id:uid('A'),sid:s.id,att:'',at:today()+' '+nowT(),...o};
  const room=o.type==='사전'?(s.closed?q.free:q.preFree):(q.wait?0:q.free);
  if(room>=o.n)a.st='확정';
  else if(q.waitFree>=o.n){a.st='대기';a.w=1+Math.max(0,...apps(s.id).map(x=>x.w||0))}
  else return null;
  D.A.push(a);return a;
}
function stat(s){
  if(s.agg)return{...s.agg,...(s.log?.att!=null?{att:s.log.att}:{})};
  const a=apps(s.id),N=f=>sum(a.filter(f),x=>x.n);
  const o={pre:N(x=>x.type==='사전'&&x.st!=='취소'),walk:N(x=>x.type==='현장'&&x.st!=='취소'&&!x.w),wait:N(x=>x.w&&x.st!=='취소'),win:N(x=>x.w&&x.st==='확정'&&x.att==='출석'),absent:N(x=>x.att==='결석'),att:N(x=>x.att==='출석')};
  if(s.log?.att!=null)o.att=s.log.att;return o;
}
const total=L=>{const o={cls:L.length,pre:0,walk:0,wait:0,win:0,absent:0,att:0};for(const s of L){const t=stat(s);for(const k in t)o[k]+=t[k]}return o};
const done=s=>s.date<today()||s.closed||!!s.log;
const avg=(V,i)=>V.length?sum(V,v=>i==null?sum(v.q,x=>x)/v.q.length:v.q[i])/V.length:0;
