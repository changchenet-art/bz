{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>Number(n).toLocaleString('ko-KR'),kd=s=>{const d=toD(s);return`${d.getFullYear()}. ${d.getMonth()+1}. ${d.getDate()}.(${dow(s)})`};
const mask=p=>String(p).replace(/^(\d{2,3})-?\d{3,4}-?(\d{4})$/,'$1-****-$2');
let U={day:today(),sid:'',q:'',st:'',type:'day',rd:today(),per:'all',sv:'',done:null,look:''};
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3200)};
const NAV=[['오늘 운영',[['today','오늘 현황'],['daily','일일 프로그램'],['applicants','신청관리'],['attend','출석관리'],['wait','대기자 출석'],['classlog','수업일지']]],
 ['보고·실적',[['report','일일·주간·월간 보고'],['total','실적 누적'],['result','설문 결과']]],['연동·안내',[['qr','QR 안내물'],['sheet','구글시트 누적'],['setup','운영 설정']]]];
const VIS=['apply','survey','board'];
const view=()=>location.hash.slice(1)||'today';
const go=h=>{if(view()===h)draw();else location.hash=h};
const T=(h,rows,foot='',cls='stack')=>rows.length?`<div class="scroll"><table class="${cls}"><thead><tr>${h.map(x=>`<th${x[0]==='>'?' class="r"':''}>${x.replace(/^>/,'')}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr${r.hot?' class="hot"':''}>${r.map((c,i)=>`<td data-l="${h[i].replace(/^>/,'')}"${h[i][0]==='>'?' class="r"':''}>${c}</td>`).join('')}</tr>`).join('')}</tbody>${foot}</table></div>`:'<div class="empty">표시할 내용이 없습니다.</div>';
const nums=a=>`<div class="nums">${a.map(([l,v,u])=>`<div><small>${l}</small><b>${v}<small>${u||''}</small></b></div>`).join('')}</div>`;
const hd=(t,p,b='')=>`<div class="hd"><div><h1>${t}</h1><p>${p}</p></div><div class="row np">${b}</div></div>`;
const foot=()=>`<p class="foot">출처: 운영관리 시스템 DB(신청·출석·수업일지·만족도)${D.set.sheet?` · <a href="${esc(D.set.sheet)}" target="_blank" rel="noopener">구글시트 원본</a>`:' · 구글시트 원본 링크는 운영 설정에서 등록'}<br>현재 값은 화면 확인용 예시 데이터이며 실제 실적이 아닙니다.</p>`;
const stTag=s=>s.log?'<span class="tag c">종료</span>':s.closed?'<span class="tag b">운영중</span>':(q=>q.free||q.preFree?'<span class="tag a">접수중</span>':q.waitFree?'<span class="tag">대기 접수</span>':'<span class="tag c">마감</span>')(seats(s));
const apTag=a=>a.att==='출석'?'<span class="tag b">출석</span>':a.att==='결석'?'<span class="tag c">결석</span>':a.st==='확정'?'<span class="tag a">확정</span>':a.st==='대기'?`<span class="tag">대기 ${a.w}번</span>`:a.st==='호출'?`<span class="tag b">호출 ${a.w}번</span>`:`<span class="tag c">${a.st}</span>`;
const dayNav=()=>`<button class="btn" data-a="day" data-v="-1" aria-label="이전 날">이전</button><input type="date" id="day" value="${U.day}" aria-label="날짜"><button class="btn" data-a="day" data-v="1" aria-label="다음 날">다음</button>`;
const live=()=>onDay(U.day).filter(s=>!s.agg&&!s.manual);
const curS=()=>{const L=live();let s=L.find(x=>x.id===U.sid)||L.find(x=>!x.log)||L[0];U.sid=s?.id||'';return s};
const sPick=()=>`<select id="sid" aria-label="회차">${live().map(s=>`<option value="${s.id}"${s.id===U.sid?' selected':''}>${s.time} ${esc(prog(s.pid).name)}</option>`).join('')}</select>`;
const noS='<div class="empty">이 날짜에는 접수용 회차가 없습니다. 지난 예시 기록은 보고·실적 화면에서 볼 수 있습니다.</div>';

const V={
today(){const L=onDay(today()),t=total(L),w=sum(L.filter(s=>!s.agg),s=>{const q=seats(s);return q.wait+q.called});
 return hd('오늘 현황',kd(today())+' · '+esc(D.set.site),'<button class="btn" data-a="upload">신청자 엑셀 업로드</button><button class="btn p" data-a="walkin">현장 접수</button>')
 +nums([['오늘 회차',L.length,'회'],['신청',num(t.pre+t.walk+t.wait),'명'],['출석',num(t.att),'명'],['지금 대기',num(w),'명'],['만족도',avg(D.V.filter(v=>v.date===today())).toFixed(1),'/ 5']])
 +`<section><div class="row"><h2>회차별 진행</h2><span class="muted">진한 면 확정, 옅은 면 대기</span></div>`
 +T(['시간','프로그램','좌석','>확정','>대기','>출석','상태','바로가기'],L.map(s=>{const p=prog(s.pid),q=s.agg||s.manual?null:seats(s),a=stat(s),c=q?q.pre+q.walk:a.att,mx=q?q.cap+q.maxW:1;
  const r=[`<b>${s.time}</b>`,`${esc(p.name)}<br><span class="muted">${esc(s.place||p.place)} · ${esc(s.teacher)}</span>`,q?`<div class="bar"><i style="width:${c/mx*100}%"></i><u style="width:${(q.wait+q.called)/mx*100}%"></u></div>`:'수기 입력',q?`${c} / ${q.cap}`:'-',q?`${q.wait+q.called} / ${q.maxW}`:'-',a.att,stTag(s),q?`<span class="row"><button class="btn s" data-a="to" data-v="attend" data-s="${s.id}">출석</button><button class="btn s" data-a="to" data-v="wait" data-s="${s.id}">대기</button></span>`:''];r.hot=s.closed&&!s.log;return r}))+'</section>'},

daily(){const L=onDay(U.day);
 return hd('일일 프로그램',kd(U.day)+' 운영 회차와 정원을 정합니다.',dayNav())
 +`<section><div class="row"><h2>회차 ${L.length}개</h2><div class="row"><button class="btn" data-a="copyday">지난주 같은 요일 복사</button><button class="btn p" data-a="ses">회차 추가</button></div></div>`
 +T(['시간','프로그램','장소','강사','>사전 정원','>현장 정원','>대기 정원','상태',''],L.map(s=>{const p=prog(s.pid);return[`<b>${s.time}</b>`,esc(p.name)+`<br><span class="muted">${esc(p.target)}</span>`,esc(s.place||p.place),esc(s.teacher),s.pre,s.walk,Math.round((s.pre+s.walk)*D.set.ratio/100),s.agg?'<span class="tag c">종료</span>':stTag(s),s.agg?'':`<span class="row"><button class="btn s" data-a="ses" data-s="${s.id}">수정</button><button class="btn s" data-a="delses" data-s="${s.id}">삭제</button></span>`]}))+'</section>'
 +`<section><div class="row"><h2>프로그램 정보</h2><button class="btn" data-a="prog">프로그램 추가</button></div>`
 +T(['프로그램','대상','장소','>시간','기본 강사','>기본 정원','',],D.P.map(p=>[`<b>${esc(p.name)}</b>${p.on?'':' <span class="tag c">중지</span>'}`,esc(p.target),esc(p.place),p.mins+'분',esc(p.teacher),`사전 ${p.pre} + 현장 ${p.walk}`,`<button class="btn s" data-a="prog" data-v="${p.id}">수정</button>`]))+'</section>'},

applicants(){const ids=new Set(live().map(s=>s.id)),all=D.A.filter(a=>ids.has(a.sid));
 const f=all.filter(a=>(!U.sidF||a.sid===U.sidF)&&(!U.st||(U.st==='현장'||U.st==='사전'?a.type===U.st:U.st==='대기'?a.st==='대기'||a.st==='호출':a.st===U.st))&&(!U.q||(a.name+a.phone).includes(U.q)));
 return hd('신청관리',`${kd(U.day)} 신청 ${all.length}건, ${sum(all,a=>a.n)}명`,dayNav())
 +`<section><label class="drop np" id="drop"><b>기존 신청자 엑셀을 여기에 놓거나 눌러서 선택</b><br><span class="muted">xlsx, xls, csv. 올리기 전에 중복과 누락을 먼저 확인합니다.</span><input type="file" id="file" accept=".xlsx,.xls,.csv" hidden></label>
 <div class="row" style="margin-top:10px"><button class="btn s" data-a="tpl">업로드 양식 받기</button><button class="btn s" data-a="xapps">현재 명단 엑셀 저장</button><button class="btn s p" data-a="walkin">현장 접수</button></div></section>
 <section><div class="row"><div class="row"><select id="sidF" aria-label="회차 필터"><option value="">전체 회차</option>${live().map(s=>`<option value="${s.id}"${U.sidF===s.id?' selected':''}>${s.time} ${esc(prog(s.pid).name)}</option>`).join('')}</select>
 <select id="st" aria-label="상태 필터">${['','사전','현장','확정','대기','취소'].map(x=>`<option value="${x}"${U.st===x?' selected':''}>${x||'전체 상태'}</option>`).join('')}</select><input id="q" placeholder="이름·연락처 검색" value="${esc(U.q)}" aria-label="검색"></div><span class="muted">${f.length}건</span></div>`
 +T(['회차','이름','연락처','>인원','구분','상태',''],f.map(a=>{const s=ses(a.sid);return[`${s.time} ${esc(prog(s.pid).name)}`,`<b>${esc(a.name)}</b>`,esc(mask(a.phone)),a.n,a.type,apTag(a),`<span class="row"><button class="btn s" data-a="editap" data-v="${a.id}">수정</button>${a.st==='취소'?'':`<button class="btn s" data-a="cancel" data-v="${a.id}">취소</button>`}</span>`]}))+'</section>'},

attend(){const s=curS();if(!s)return hd('출석관리',kd(U.day),dayNav())+noS;
 const L=apps(s.id).filter(a=>a.st==='확정'),q=seats(s),N=f=>sum(L.filter(f),a=>a.n);
 return hd('출석관리',`${kd(U.day)} ${s.time} ${esc(prog(s.pid).name)}`,dayNav()+sPick())
 +nums([['확정',N(()=>1),'명'],['출석',N(a=>a.att==='출석'),'명'],['미확인',N(a=>!a.att),'명'],['결석',N(a=>a.att==='결석'),'명'],['대기에게 열린 자리',q.free,'석']])
 +`<section><div class="row"><h2>확정자 명단</h2><div class="row"><button class="btn" data-a="allin">미확인 전원 출석</button>${s.closed?'<button class="btn" data-a="reopen">출석 마감 취소</button>':'<button class="btn p" data-a="close">출석 마감하고 빈자리 열기</button>'}</div></div>
 <p class="muted" style="margin-bottom:10px">마감하면 미확인자는 결석 처리되고, 남은 자리 전부가 대기 순번으로 넘어갑니다.</p>`
 +T(['이름','연락처','>인원','구분','출석 확인'],L.map(a=>[`<b>${esc(a.name)}</b>`,esc(mask(a.phone)),a.n,a.type+(a.w?` (대기 ${a.w}번)`:''),`<span class="row"><button class="btn s${a.att==='출석'?' on':''}" data-a="att" data-v="${a.id}" data-x="출석" aria-pressed="${a.att==='출석'}">출석</button><button class="btn s${a.att==='결석'?' on':''}" data-a="att" data-v="${a.id}" data-x="결석" aria-pressed="${a.att==='결석'}">결석</button></span>`]))+'</section>'},

wait(){const s=curS();if(!s)return hd('대기자 출석',kd(U.day),dayNav())+noS;
 const q=seats(s),L=apps(s.id).filter(a=>a.w).sort((a,b)=>a.w-b.w),nx=L.find(a=>a.st==='대기');
 return hd('대기자 출석',`${kd(U.day)} ${s.time} ${esc(prog(s.pid).name)}`,dayNav()+sPick())
 +nums([['열린 자리',q.free,'석'],['다음 순번',nx?nx.w:'-',nx?`번 (${nx.n}명)`:''],['호출 중',q.called,'명'],['대기',q.wait,`/ ${q.maxW}명`]])
 +`<section><div class="row"><h2>대기 순번</h2><div class="row"><button class="btn" data-go="board">공지판 띄우기</button><button class="btn p" data-a="next"${nx?'':' disabled'}>다음 순번 호출</button></div></div>`
 +(s.closed?'':'<p class="muted" style="margin-bottom:10px">아직 출석 마감 전이라 현장 정원의 빈자리만 열려 있습니다.</p>')
 +T(['순번','이름','연락처','>인원','상태','처리'],L.map(a=>{const r=[`<b style="font-size:22px">${a.w}</b>`,esc(a.name),esc(mask(a.phone)),a.n,apTag(a),`<span class="row">${a.st==='대기'?`<button class="btn s" data-a="call" data-v="${a.id}">호출</button>`:a.st==='호출'?`<button class="btn s p" data-a="enter" data-v="${a.id}">입장·출석</button><button class="btn s" data-a="skip" data-v="${a.id}">미응답</button>`:a.st==='미응답'?`<button class="btn s" data-a="back" data-v="${a.id}">대기 복귀</button>`:''}</span>`];r.hot=a.st==='호출';return r}))+'</section>'},

classlog(){const L=onDay(U.day);
 return hd('수업일지',`${kd(U.day)} 수업 내용을 직접 적습니다. 저장하면 일일보고에 바로 들어갑니다.`,dayNav()+'<button class="btn p" data-a="manual">접수 없는 수업 추가</button>')
 +'<section>'+T(['시간','프로그램','강사','>출석','수업 내용','특이사항',''],L.map(s=>[`<b>${s.time}</b>`,esc(prog(s.pid).name),esc(s.log?.by||s.teacher),stat(s).att+(s.log?.att!=null?'<br><span class="muted">수기</span>':''),esc(s.log?.content||'')||'<span class="tag">미작성</span>',esc(s.log?.note||''),`<button class="btn s" data-a="log" data-s="${s.id}">${s.log?'수정':'작성'}</button>`]))+'</section>'},

report(){const R=range(U.type,U.rd),L=D.S.filter(s=>s.date>=R.a&&s.date<=R.b&&done(s)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)),t=total(L),sv=D.V.filter(v=>v.date>=R.a&&v.date<=R.b),nk=U.type+R.a;
 const by=(keys,f,label)=>T([label,'>회차','>사전','>현장','>대기 입장','>결석','>출석'],keys.map(k=>{const x=total(L.filter(s=>f(s,k)));return[esc(U.type==='day'||label==='프로그램'?prog(k).name:k),x.cls,x.pre,x.walk,x.win,x.absent,num(x.att)]}),`<tfoot><tr><td>계</td>${[t.cls,t.pre,t.walk,t.win,t.absent,t.att].map(x=>`<td class="r">${num(x)}</td>`).join('')}</tr></tfoot>`,'');
 const pids=[...new Set(L.map(s=>s.pid))],logs=L.filter(s=>s.log&&(U.type==='day'||s.log.note));
 const wk=d=>{const m=range('week',d);return`${m.a.slice(5)} ~ ${m.b.slice(5)}`};
 return `<div class="np">${hd('운영 보고',"수업일지와 출석 기록으로 자동 작성됩니다.",`<div class="seg">${[['day','일일'],['week','주간'],['month','월간']].map(([k,l])=>`<button data-a="rt" data-v="${k}" aria-pressed="${U.type===k}">${l}</button>`).join('')}</div><input type="date" id="rd" value="${U.rd}" aria-label="기준일"><button class="btn" data-a="xrep">엑셀 저장</button><button class="btn p" data-a="print">인쇄·PDF</button>`)}</div>
 <article class="paper"><h1>${{day:'일일',week:'주간',month:'월간'}[U.type]} 운영 보고</h1><p class="c">${esc(D.set.site)} · ${R.a===R.b?kd(R.a):kd(R.a)+' ~ '+kd(R.b)}</p>
 <h2>Ⅰ. 운영 요약</h2>${T(['운영 회차','신청 인원','출석 인원','대기 입장','결석','만족도'],[[t.cls+'회',num(t.pre+t.walk+t.wait)+'명',`<b>${num(t.att)}명</b>`,t.win+'명',t.absent+'명',sv.length?`${avg(sv).toFixed(2)} (응답 ${sv.length}건)`:'응답 없음']],'','')}
 <h2>Ⅱ. 프로그램별 실적</h2>${by(pids,(s,k)=>s.pid===k,'프로그램')}
 ${U.type==='week'?`<h2>Ⅲ. 날짜별 실적</h2>${by([...new Set(L.map(s=>s.date))],(s,k)=>s.date===k,'날짜')}`:U.type==='month'?`<h2>Ⅲ. 주별 실적</h2>${by([...new Set(L.map(s=>wk(s.date)))],(s,k)=>wk(s.date)===k,'기간')}`:''}
 <h2>${U.type==='day'?'Ⅲ. 수업 내용':'Ⅳ. 수업 특이사항'}</h2>${T(['일시','프로그램','강사','수업 내용','특이사항'],logs.map(s=>[`${s.date.slice(5)} ${s.time}`,esc(prog(s.pid).name),esc(s.log.by||s.teacher),esc(s.log.content),esc(s.log.note)||'-']),'','')}
 <h2>${U.type==='day'?'Ⅳ':'Ⅴ'}. 종합 의견</h2><div class="ed" contenteditable="true" role="textbox" aria-label="종합 의견" data-note="${nk}">${esc(D.notes[nk]||'')}</div>${foot()}</article>`},

total(){const ms=[...new Set(D.S.filter(done).map(s=>s.date.slice(0,7)))].sort(),L=D.S.filter(s=>done(s)&&(U.per==='all'||s.date.startsWith(U.per))),t=total(L);
 const m=ms.map(k=>[k,total(D.S.filter(s=>done(s)&&s.date.startsWith(k)))]),mx=Math.max(1,...m.map(x=>x[1].att)),p=[...new Set(L.map(s=>s.pid))].map(k=>[k,total(L.filter(s=>s.pid===k))]);
 return hd('실적 누적','운영을 마친 회차만 집계합니다.',`<select id="per" aria-label="기간"><option value="all">전체 기간</option>${ms.map(k=>`<option${U.per===k?' selected':''}>${k}</option>`).join('')}</select><button class="btn" data-a="xtot">엑셀 저장</button>`)
 +nums([['운영 회차',num(t.cls),'회'],['출석 인원',num(t.att),'명'],['현장 신청',num(t.walk),'명'],['대기 입장',num(t.win),'명'],['결석',num(t.absent),'명']])
 +`<section><div class="row"><h2>월별 출석 인원</h2></div><div class="bl">${m.map(([k,x])=>`<span>${k}</span><div class="bar"><i style="width:${x.att/mx*100}%"></i></div><b>${num(x.att)}명</b>`).join('')}</div></section>
 <section><div class="row"><h2>프로그램별 누적</h2></div>`+T(['프로그램','>회차','>사전','>현장','>대기 입장','>결석','>출석','>만족도'],p.map(([k,x])=>{const v=D.V.filter(v=>v.pid===k&&(U.per==='all'||v.date.startsWith(U.per)));return[`<b>${esc(prog(k).name)}</b>`,x.cls,num(x.pre),num(x.walk),num(x.win),num(x.absent),num(x.att),v.length?avg(v).toFixed(2):'-']}))+'</section>'+foot()},

result(){const vs=D.V.filter(v=>!U.sv||v.pid===U.sv),tx=vs.filter(v=>v.text).slice(-12).reverse();
 return hd('설문 결과','프로그램별 QR로 받은 만족도입니다. 5점 만점입니다.',`<select id="sv" aria-label="프로그램"><option value="">전체 프로그램</option>${D.P.map(p=>`<option value="${p.id}"${U.sv===p.id?' selected':''}>${esc(p.name)}</option>`).join('')}</select><button class="btn" data-a="xsv">엑셀 저장</button>`)
 +nums([['평균',avg(vs).toFixed(2),'/ 5'],['응답',num(vs.length),'건'],['4점 이상',vs.length?Math.round(vs.filter(v=>v.q[0]>=4).length/vs.length*100):0,'%']])
 +`<div class="cols"><section><div class="row"><h2>문항별 평균</h2></div><div class="bl">${QS.map((q,i)=>`<span>${q}</span><div class="bar"><i style="width:${avg(vs,i)/5*100}%"></i></div><b>${avg(vs,i).toFixed(2)}</b>`).join('')}</div></section>
 <section><div class="row"><h2>프로그램별 평균</h2></div><div class="bl">${D.P.map(p=>{const v=D.V.filter(x=>x.pid===p.id);return`<span>${esc(p.name)}</span><div class="bar"><i style="width:${avg(v)/5*100}%"></i></div><b>${avg(v).toFixed(2)}</b>`}).join('')}</div></section></div>
 <section><div class="row"><h2>최근 의견</h2></div>`+T(['날짜','프로그램','의견'],tx.map(v=>[v.date,esc(prog(v.pid).name),esc(v.text)]))+'</section>'+foot()},

qr(){const c=(t,d,h)=>`<div>${qr(D.set.url+'#'+h)}<h3>${t}</h3><p class="muted">${d}</p><button class="btn s np" style="margin-top:10px" data-go="${h}">화면 열기</button></div>`;
 return hd('QR 안내물','출입구와 체험실에 붙일 QR입니다.','<button class="btn p" data-a="print">인쇄</button>')
 +`<p class="box np" style="margin-bottom:22px">지금 QR은 임시 주소(${esc(D.set.url)})로 연결됩니다. 배포 주소가 정해지면 운영 설정에서 바꾼 뒤 인쇄하세요.</p>
 <section><div class="row"><h2>현장 신청</h2></div><div class="qr">${c('현장 신청','출입구 비치','apply')}${c('대기 순번 확인','대기석 비치','apply-my')}</div></section>
 <section><div class="row"><h2>프로그램별 만족도</h2></div><div class="qr">${D.P.filter(p=>p.on).map(p=>c(esc(p.name),'만족도 조사','survey-'+p.id)).join('')}</div></section>`},

sheet(){const cnt=[['신청자',D.A.length,'접수번호, 회차, 이름, 연락처, 인원, 구분, 상태'],['출석',D.A.filter(a=>a.att).length,'접수번호, 회차, 출석 여부, 인원'],['대기자',D.A.filter(a=>a.w).length,'회차, 순번, 인원, 호출 결과'],['수업일지',D.S.filter(s=>s.log).length,'일시, 프로그램, 강사, 출석, 내용, 특이사항'],['만족도',D.V.length,'일자, 프로그램, 문항 5개, 의견'],['실적누적',D.S.filter(done).length,'일자, 회차, 프로그램, 사전, 현장, 대기입장, 결석, 출석']],w=D.q.filter(x=>!x.ok);
 return hd('구글시트 누적','시스템 DB에 저장된 기록을 시트에 계속 쌓습니다.','<button class="btn p" data-a="sync">지금 동기화</button>')
 +`<p class="box" style="margin-bottom:22px">화면 시안이라 실제 구글시트로는 전송되지 않습니다. 서버를 만들 때 연결합니다.</p>`
 +nums([['전송 대기',w.length,'건'],['시트 탭',cnt.length,'개'],['개인정보',D.set.mask?'가림':'원본','']])
 +`<section><div class="row"><h2>탭 구성</h2></div>${T(['탭','>쌓일 행','열'],cnt.map(x=>[`<b>${x[0]}</b>`,num(x[1]),x[2]]))}</section><section><div class="row"><h2>변경 기록</h2></div>${T(['시각','탭','내용','상태'],D.q.slice(0,30).map(x=>[x.at,x.tab,esc(x.msg),x.ok?'<span class="tag a">시안 처리됨</span>':'<span class="tag">대기</span>']))}</section>`},

setup(){const c=D.set;return hd('운영 설정','대기 정원과 연결 주소를 정합니다.')
 +`<form id="fset" class="g2" style="max-width:760px"><label class="f">시설명<input name="site" value="${esc(c.site)}" required></label><label class="f">대기 정원(확정 정원 대비 %)<input name="ratio" type="number" min="0" max="300" step="10" value="${c.ratio}" required></label><label class="f">배포 주소<input name="url" type="url" value="${esc(c.url)}" required></label><label class="f">구글시트 링크<input name="sheet" type="url" placeholder="https://docs.google.com/..." value="${esc(c.sheet)}"></label>
 <label class="row"><input type="checkbox" name="mask"${c.mask?' checked':''}>시트에는 이름·연락처를 가려서 보내기</label><div class="row"><button class="btn p">저장</button></div></form>
 <section style="margin-top:34px"><p class="box">정원 20명(사전 14 + 현장 6)이면 대기는 <b>${Math.round(20*c.ratio/100)}명</b>까지 받습니다. 사전·현장 정원은 일일 프로그램에서 회차마다 바꿀 수 있습니다.</p></section>
 <section><button class="btn" data-a="reset">예시 데이터로 되돌리기</button></section>`}
};

function apply(){const my=view()==='apply-my',L=onDay(today()).filter(s=>!s.agg&&!s.manual&&!s.log);let h;
 if(U.done&&!my){const a=D.A.find(x=>x.id===U.done);if(a)h=ticket(a)+'<button class="btn" data-a="again">다른 신청하기</button>'}
 if(my){const f=U.look?D.A.filter(a=>a.phone.replace(/\D/g,'')===U.look&&ses(a.sid)?.date===today()):null;
  h=`<h1>내 순번 확인</h1><form id="flook"><label class="f">신청할 때 적은 연락처<input id="look" name="phone" inputmode="tel" required placeholder="010-0000-0000"></label><button class="btn p">확인</button></form>${f?f.length?f.map(ticket).join(''):'<div class="empty">오늘 신청 내역이 없습니다.</div>':''}`}
 h||=`<div><h1>현장 신청</h1><p class="muted">${esc(D.set.site)} · ${kd(today())}</p></div><form id="fapply"><fieldset><legend>프로그램 선택</legend><div class="pick">${L.map(s=>{const q=seats(s),f=q.wait?0:q.free,x=!f&&!q.waitFree;return`<label><input type="radio" name="sid" value="${s.id}" required${x?' disabled':''}><span><b>${s.time} ${esc(prog(s.pid).name)}</b><small>${esc(prog(s.pid).target)} · ${prog(s.pid).mins}분</small></span>${f?`<span class="tag a" style="flex:none">${f}자리</span>`:x?'<span class="tag c" style="flex:none">마감</span>':`<span class="tag" style="flex:none">대기 접수</span>`}</label>`}).join('')||'<div class="empty">지금 신청할 수 있는 회차가 없습니다.</div>'}</div></fieldset>
 <label class="f">이름<input id="v-name" name="name" required maxlength="20"></label><label class="f">연락처<input id="v-phone" name="phone" inputmode="tel" required pattern="0[0-9]{1,2}-?[0-9]{3,4}-?[0-9]{4}" placeholder="010-0000-0000"></label><label class="f">참여 인원<input id="v-n" name="n" type="number" min="1" max="10" value="1" required></label>
 <label class="row" style="flex-wrap:nowrap"><input type="checkbox" name="ok" required><span>신청 확인과 순번 안내를 위한 이름·연락처 수집에 동의합니다.</span></label><button class="btn p">신청하기</button></form>`;
 return`<div class="vis"><div class="phone st"><div class="seg" style="justify-self:start"><button data-go="apply" aria-pressed="${!my}">현장 신청</button><button data-go="apply-my" aria-pressed="${my}">내 순번</button></div><div class="st">${h}</div></div></div>`}
function ticket(a){const s=ses(a.sid),p=prog(s.pid),f=a.st==='대기'?apps(s.id).filter(x=>x.st==='대기'&&x.w<a.w).length:0;
 const m={확정:['확정','시작 5분 전까지 '+esc(p.place)+'로 와 주세요.'],대기:[a.w+'번',`대기 접수되었습니다. 앞에 ${f}팀이 있습니다.`],호출:[a.w+'번','지금 입장해 주세요.'],미응답:[a.w+'번','호출 시간이 지났습니다. 직원에게 문의해 주세요.'],취소:['취소','취소된 신청입니다.']}[a.st];
 return`<div class="big"><span>${s.time} ${esc(p.name)}</span><b>${m[0]}</b><span>${m[1]}</span></div><p class="muted" style="text-align:center">${esc(a.name)} 외 포함 ${a.n}명</p>`.replace(' 외 포함 1명',' 1명').replace('외 포함','포함')}
function survey(pid){const p=D.P.find(x=>x.id===pid);
 if(!p)return`<div class="vis"><div class="phone st"><h1>만족도 조사</h1><p>참여한 프로그램을 골라 주세요.</p>${D.P.filter(p=>p.on).map(p=>`<button class="btn" data-go="survey-${p.id}">${esc(p.name)}</button>`).join('')}</div></div>`;
 if(U.sent===pid)return`<div class="vis"><div class="phone st"><div class="big"><h1>감사합니다</h1><p>${esc(p.name)} 의견이 접수되었습니다.</p></div></div></div>`;
 return`<div class="vis"><div class="phone st"><div><h1>${esc(p.name)}</h1><p class="muted">만족도 조사 · 이름은 받지 않습니다</p></div><form id="fsv" data-p="${pid}">${QS.map((q,i)=>`<fieldset><legend>${q}</legend><div class="sc">${[1,2,3,4,5].map(n=>`<label><input type="radio" name="q${i}" value="${n}" required aria-label="${n}점">${n}</label>`).join('')}</div><div class="ends"><span>아쉬워요</span><span>좋아요</span></div></fieldset>`).join('')}<label class="f">남기고 싶은 말(선택)<textarea id="v-text" name="text" rows="3" maxlength="300"></textarea></label><button class="btn p">보내기</button></form></div></div>`}
function board(){const L=onDay(today()).filter(s=>!s.agg&&!s.manual&&!s.log&&apps(s.id).some(a=>a.w));
 return`<div class="board"><div class="bh"><h1>대기 순번 안내</h1><span>${kd(today())} ${nowT()} · 호출된 번호는 체험실 앞으로 와 주세요</span></div>${L.map(s=>{const a=apps(s.id).filter(x=>x.w).sort((x,y)=>x.w-y.w),c=a.filter(x=>x.st==='호출').map(x=>x.w),n=a.filter(x=>x.st==='대기').map(x=>x.w);return`<div class="lane"><div><h2>${esc(prog(s.pid).name)}</h2><small>${s.time} · ${esc(prog(s.pid).place)}</small></div><div><small>지금 입장</small><span class="now">${c.join(' ')||'-'}</span></div><div><small>대기 ${n.length}팀</small><span class="nx">${n.slice(0,6).join(' · ')||'없음'}${n.length>6?' …':''}</span></div></div>`}).join('')||'<div class="lane"><h2>현재 대기가 없습니다</h2></div>'}</div>`}

const qr=t=>{const q=qrcode(0,'M');q.addData(t);q.make();return q.createSvgTag({cellSize:4,margin:8,scalable:true})};
function range(t,d){if(t==='day')return{a:d,b:d};if(t==='week'){const a=addD(d,-((toD(d).getDay()+6)%7));return{a,b:addD(a,6)}}const x=toD(d);return{a:d.slice(0,8)+'01',b:ymd(new Date(x.getFullYear(),x.getMonth()+1,0))}}

function draw(){const v=view(),base=v.split('-')[0],root=$('#root'),vis=VIS.includes(base),y=$('.side')?.scrollLeft;
 if(vis)root.innerHTML=base==='apply'?apply():base==='survey'?survey(v.split('-')[1]):board();
 else{const k=V[v]?v:'today',wc=D.A.filter(a=>ses(a.sid)?.date===today()&&(a.st==='대기'||a.st==='호출')).length;
  root.innerHTML=`<div class="app"><nav class="side np" aria-label="관리 메뉴">${NAV.map(([g,l])=>`<p>${g}</p>${l.map(([i,n])=>`<button data-go="${i}"${i===k?' aria-current="page"':''}>${n}${i==='wait'&&wc?`<span>${wc}</span>`:''}</button>`).join('')}`).join('')}</nav><main>${V[k]()}</main></div>`;if(y)$('.side').scrollLeft=y}
 $$('#mode button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===(base==='board'?2:vis?1:0))));
 const c=document.documentElement.dataset.c||'green';$$('.sw button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c===c)));}

/* 대화상자 */
const dlg=$('#dlg');
function form(title,fields,cb,btn='저장'){dlg.className='';dlg.innerHTML=`<form id="fd"><h2>${title}</h2><div class="g2">${fields.map(f=>f.html||`<label class="f"${f.wide?' style="grid-column:1/-1"':''}>${f.l}${f.o?`<select name="${f.k}">${f.o.map(([v,t])=>`<option value="${esc(v)}"${v===f.v?' selected':''}>${esc(t)}</option>`).join('')}</select>`:f.area?`<textarea name="${f.k}" rows="3">${esc(f.v)}</textarea>`:`<input name="${f.k}" type="${f.t||'text'}" value="${esc(f.v)}"${f.t==='number'?` min="${f.min??0}"`:''}${f.opt?'':' required'}>`}</label>`).join('')}</div><div class="row end"><button type="button" class="btn" data-a="x">닫기</button><button class="btn p">${btn}</button></div></form>`;
 dlg.showModal();$('#fd').onsubmit=e=>{e.preventDefault();if(cb(Object.fromEntries(new FormData(e.target)))!==false){dlg.close();save();draw()}}}
const ask=(t,m,cb,b)=>form(t,[{html:`<p style="grid-column:1/-1">${m}</p>`}],cb,b);
const pOpt=()=>D.P.filter(p=>p.on).map(p=>[p.id,p.name]);
function walkin(){const L=live().filter(s=>!s.log);if(!L.length)return toast('접수할 수 있는 회차가 없습니다.');
 form('현장 접수',[{k:'sid',l:'회차',o:L.map(s=>[s.id,`${s.time} ${prog(s.pid).name} (빈자리 ${seats(s).free})`]),v:U.sid,wide:1},{k:'name',l:'이름'},{k:'phone',l:'연락처',t:'tel'},{k:'n',l:'인원',t:'number',v:1,min:1}],o=>{const a=place(ses(o.sid),{name:o.name.trim(),phone:o.phone,n:+o.n,type:'현장'});if(!a){toast('남은 자리와 대기 정원을 넘었습니다.');return false}queue('신청자',`${a.name} 현장 접수`);toast(a.st==='확정'?'확정되었습니다.':`대기 ${a.w}번입니다.`)},'접수')}

/* 엑셀 업로드 */
const HM={name:/^(이름|성명|신청자|신청자명|예약자|예약자명|참가자)$/,phone:/(연락처|전화|휴대|핸드폰)/,n:/(인원|참여인원|신청인원)/,prog:/(프로그램|강좌|과정)/,date:/(교육일|날짜|일자|체험일|희망일|방문일)/,time:/(시간|회차|시작)/};
const cellD=v=>{if(v instanceof Date)return ymd(v);const m=String(v||'').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);return m?`${m[1]}-${pad(m[2])}-${pad(m[3])}`:''};
const cellT=v=>{if(v instanceof Date)return pad(v.getHours())+':'+pad(v.getMinutes());const s=String(v||''),m=s.match(/(\d{1,2})\s*[:시]\s*(\d{1,2})?/);if(!m)return'';let h=+m[1];if(/오후|PM/i.test(s)&&h<12)h+=12;return pad(h)+':'+pad(m[2]||0)};
const fixP=v=>{let s=String(v??'').replace(/\D/g,'');if(/^1[0-9]{8,9}$/.test(s))s='0'+s;return s.replace(/^(02|\d{3})(\d{3,4})(\d{4})$/,'$1-$2-$3')};
let rowsX=[],mapX={};
async function readX(file){let wb;try{wb=XLSX.read(await file.arrayBuffer(),{cellDates:true})}catch{return toast('파일을 읽지 못했습니다. xlsx, xls, csv인지 확인해 주세요.')}
 const g=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:'',blankrows:false});
 const norm=x=>String(x).replace(/\s|\(.*?\)|\*/g,''),hi=g.findIndex(r=>r.some(c=>HM.name.test(norm(c))));
 if(hi<0)return toast('이름(성명) 열을 찾지 못했습니다. 업로드 양식을 확인해 주세요.');
 mapX={};g[hi].forEach((c,i)=>{for(const k in HM)if(mapX[k]==null&&HM[k].test(norm(c))){mapX[k]=i;break}});
 rowsX=g.slice(hi+1).filter(r=>String(r[mapX.name]??'').trim());preview(file.name,'')}
function check(fix){const seen=new Set();return rowsX.map(r=>{const c=k=>mapX[k]==null?'':r[mapX[k]],o={name:String(c('name')).trim(),phone:fixP(c('phone')),n:c('n')===''?1:parseInt(String(c('n')).replace(/\D/g,''),10),type:'사전'};
  let s;if(fix)s=ses(fix);else{const pn=String(c('prog')).replace(/\s/g,''),d=cellD(c('date')),t=cellT(c('time')),m=D.S.filter(x=>!x.agg&&!x.manual&&x.date===d&&(!t||x.time===t)&&(!pn||prog(x.pid).name.replace(/\s/g,'')===pn));s=m.length===1?m[0]:null;if(m.length>1)o.err='회차가 여러 개'}
  const key=s?.id+o.name+o.phone;if(!o.phone)o.err='연락처 없음';else if(!(o.n>0))o.err='인원 오류';else if(!s)o.err||='회차를 찾지 못함';else if(seen.has(key)||apps(s.id).some(a=>a.name===o.name&&a.phone===o.phone&&a.st!=='취소'))o.err='중복';seen.add(key);o.sid=s?.id;return o})}
function preview(fn,fix){const c=check(fix),ok=c.filter(x=>!x.err);dlg.className='w';
 dlg.innerHTML=`<h2>업로드 확인</h2><p class="muted">${esc(fn)} · ${c.length}건 중 등록 가능 ${ok.length}건, 확인 필요 ${c.length-ok.length}건</p><label class="f" style="margin:14px 0">등록할 회차<select id="fix"><option value="">엑셀의 날짜·시간·프로그램 열로 자동 배정</option>${D.S.filter(s=>!s.agg&&!s.manual&&!s.log&&s.date>=today()).map(s=>`<option value="${s.id}"${s.id===fix?' selected':''}>${s.date} ${s.time} ${esc(prog(s.pid).name)}</option>`).join('')}</select></label>
 ${T(['이름','연락처','>인원','회차','확인'],c.slice(0,100).map(x=>[esc(x.name),esc(x.phone),x.n||'-',x.sid?`${ses(x.sid).date.slice(5)} ${ses(x.sid).time} ${esc(prog(ses(x.sid).pid).name)}`:'-',x.err?`<span class="tag c">${x.err}</span>`:'<span class="tag a">등록 가능</span>']))}<div class="row end"><button class="btn" data-a="x">닫기</button><button class="btn p" id="imp"${ok.length?'':' disabled'}>${ok.length}건 등록</button></div>`;
 if(!dlg.open)dlg.showModal();$('#fix').onchange=e=>preview(fn,e.target.value);
 $('#imp').onclick=()=>{let a=0,w=0,x=0;for(const{err,sid,...o}of ok){const r=place(ses(sid),o);r?r.st==='확정'?a++:w++:x++}queue('신청자',`엑셀 등록 ${a+w}건`);U.day=ses(ok[0].sid).date;U.sidF='';dlg.close();draw();toast(`확정 ${a}건, 대기 ${w}건${x?`, 정원 초과로 미등록 ${x}건`:''}`)}}
function xls(name,sheets){const wb=XLSX.utils.book_new();for(const[n,r]of sheets){const w=XLSX.utils.aoa_to_sheet(r);w['!cols']=r[0].map(()=>({wch:16}));XLSX.utils.book_append_sheet(wb,w,n)}XLSX.writeFile(wb,name+'.xlsx')}
const SR=['일자','시간','프로그램','강사','사전','현장','대기입장','결석','출석','수업내용','특이사항'],sr=s=>{const t=stat(s);return[s.date,s.time,prog(s.pid).name,s.log?.by||s.teacher,t.pre,t.walk,t.win,t.absent,t.att,s.log?.content||'',s.log?.note||'']};
const src=['출처','운영관리 시스템 DB · 화면 확인용 예시 데이터 포함 가능',D.set.sheet||''];

const ap=v=>D.A.find(a=>a.id===v);
function callA(a){const q=seats(ses(a.sid));if(a.n>q.free)return toast(`${a.w}번은 ${a.n}명인데 열린 자리는 ${q.free}석입니다.`);a.st='호출';queue('대기자',`${a.w}번 호출`);draw();toast(`${a.w}번을 호출했습니다. 공지판에 표시됩니다.`)}
const ACT={
 x:()=>dlg.close(),day:b=>{U.day=addD(U.day,+b.dataset.v);draw()},to:b=>{U.day=today();U.sid=b.dataset.s;go(b.dataset.v)},walkin,
 upload:()=>{go('applicants');setTimeout(()=>$('#drop')?.scrollIntoView({block:'center'}),50)},
 tpl:()=>xls('신청자_업로드양식',[['신청자',[['이름','연락처','인원','프로그램','교육일','시간'],['홍길동','010-0000-0000',2,D.P[0].name,today(),'10:00']]]]),
 xapps:()=>xls('신청자_'+U.day,[['신청자',[['일자','시간','프로그램','이름','연락처','인원','구분','상태','대기순번','출석'],...live().flatMap(s=>apps(s.id).map(a=>[s.date,s.time,prog(s.pid).name,a.name,a.phone,a.n,a.type,a.st,a.w||'',a.att]))]]]),
 xrep:()=>{const R=range(U.type,U.rd),L=D.S.filter(s=>s.date>=R.a&&s.date<=R.b&&done(s)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));xls(`운영보고_${R.a}_${R.b}`,[['운영실적',[SR,...L.map(sr),[],src]],['종합의견',[['종합 의견'],[D.notes[U.type+R.a]||'']]]])},
 xtot:()=>xls('실적누적',[['실적누적',[SR,...D.S.filter(s=>done(s)&&(U.per==='all'||s.date.startsWith(U.per))).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).map(sr),[],src]]]),
 xsv:()=>xls('만족도',[['만족도',[['일자','프로그램',...QS,'의견'],...D.V.filter(v=>!U.sv||v.pid===U.sv).map(v=>[v.date,prog(v.pid).name,...v.q,v.text]),[],src]]]),
 print:()=>window.print(),rt:b=>{U.type=b.dataset.v;draw()},
 att:b=>{const a=ap(b.dataset.v),v=b.dataset.x;if(a.att==='결석'&&seats(ses(a.sid)).cap-seats(ses(a.sid)).pre-seats(ses(a.sid)).walk-seats(ses(a.sid)).called<a.n)return toast('이미 대기자가 입장해 남은 자리가 없습니다.');a.att=a.att===v?'':v;queue('출석',`${a.name} ${a.att||'확인 취소'}`);draw()},
 allin:()=>{let n=0;apps(U.sid).forEach(a=>{if(a.st==='확정'&&!a.att){a.att='출석';n++}});queue('출석',`일괄 출석 ${n}건`);draw();toast(`${n}건을 출석 처리했습니다.`)},
 close:()=>{const s=ses(U.sid),m=apps(s.id).filter(a=>a.st==='확정'&&!a.att);ask('출석 마감',`미확인 ${m.length}건(${sum(m,a=>a.n)}명)을 결석 처리하고 빈자리를 대기자에게 엽니다.`,()=>{m.forEach(a=>{a.att='결석';a.auto=true});s.closed=true;queue('출석',`${s.time} 출석 마감`);setTimeout(()=>toast(`${seats(s).free}석이 대기자에게 열렸습니다.`))},'마감')},
 reopen:()=>{const s=ses(U.sid);if(apps(s.id).some(a=>a.w&&(a.st==='호출'||a.win)))return toast('이미 호출하거나 입장한 대기자가 있어 되돌릴 수 없습니다.');s.closed=false;apps(s.id).forEach(a=>{if(a.auto){a.att='';delete a.auto}});queue('출석',`${s.time} 마감 취소`);draw()},
 next:()=>callA(apps(U.sid).filter(a=>a.st==='대기').sort((a,b)=>a.w-b.w)[0]),call:b=>callA(ap(b.dataset.v)),
 enter:b=>{const a=ap(b.dataset.v);Object.assign(a,{st:'확정',att:'출석',win:true});queue('대기자',`${a.w}번 입장`);draw()},skip:b=>{const a=ap(b.dataset.v);a.st='미응답';queue('대기자',`${a.w}번 미응답`);draw()},back:b=>{ap(b.dataset.v).st='대기';save();draw()},
 cancel:b=>{const a=ap(b.dataset.v);ask('신청 취소',`${esc(a.name)} (${a.n}명) 신청을 취소합니다.`,()=>{a.st='취소';a.att='';queue('신청자',`${a.name} 취소`)},'신청 취소')},
 editap:b=>{const a=ap(b.dataset.v);form('신청 정보 수정',[{k:'name',l:'이름',v:a.name},{k:'phone',l:'연락처',v:a.phone},{k:'n',l:'인원',t:'number',min:1,v:a.n}],o=>{const d=+o.n-a.n,q=seats(ses(a.sid)),room=a.st==='대기'?q.waitFree:a.st==='확정'&&a.type==='사전'&&!ses(a.sid).closed?q.preFree:q.free;if(d>0&&d>room&&a.st!=='취소'){toast(`늘릴 수 있는 인원은 ${room}명입니다.`);return false}Object.assign(a,o,{n:+o.n});queue('신청자',`${a.name} 수정`)})},
 ses:b=>{const s=ses(b.dataset.s),p=D.P.find(x=>x.on);if(!s&&!p)return toast('먼저 프로그램을 추가해 주세요.');form(s?'회차 수정':'회차 추가',[{k:'time',l:'시작 시간',t:'time',v:s?.time||'14:00'},{k:'pid',l:'프로그램',o:s?[[s.pid,prog(s.pid).name]]:pOpt(),v:s?.pid},{k:'teacher',l:'강사',v:s?.teacher??p.teacher},{k:'pre',l:'사전 정원',t:'number',v:s?.pre??p.pre},{k:'walk',l:'현장 정원',t:'number',v:s?.walk??p.walk}],o=>{o.pre=+o.pre;o.walk=+o.walk;if(s){const q=seats(s);if(o.pre+o.walk<q.pre+q.walk+q.called){toast('이미 확정된 인원보다 정원을 줄일 수 없습니다.');return false}Object.assign(s,o)}else D.S.push({id:uid('S'),date:U.day,closed:false,...o});queue('실적누적',`${U.day} ${o.time} 회차 저장`)})},
 delses:b=>{const s=ses(b.dataset.s);if(apps(s.id).length)return toast('신청자가 있는 회차는 삭제할 수 없습니다.');ask('회차 삭제',`${s.time} ${esc(prog(s.pid).name)} 회차를 삭제합니다.`,()=>{D.S=D.S.filter(x=>x!==s)},'삭제')},
 copyday:()=>{const L=onDay(addD(U.day,-7)).filter(s=>!s.manual);let n=0;for(const s of L)if(!onDay(U.day).some(x=>x.time===s.time&&x.pid===s.pid)){D.S.push({id:uid('S'),date:U.day,time:s.time,pid:s.pid,pre:s.pre,walk:s.walk,teacher:s.teacher,closed:false});n++}save();draw();toast(n?`${n}개 회차를 복사했습니다.`:'복사할 회차가 없습니다.')},
 prog:b=>{const p=D.P.find(x=>x.id===b.dataset.v);form(p?'프로그램 수정':'프로그램 추가',[{k:'name',l:'프로그램명',v:p?.name},{k:'target',l:'대상',v:p?.target},{k:'place',l:'장소',v:p?.place},{k:'mins',l:'소요 시간(분)',t:'number',v:p?.mins??50},{k:'teacher',l:'기본 강사',v:p?.teacher},{k:'pre',l:'기본 사전 정원',t:'number',v:p?.pre??14},{k:'walk',l:'기본 현장 정원',t:'number',v:p?.walk??6},{k:'on',l:'운영 여부',o:[['1','운영'],['','중지']],v:p&&!p.on?'':'1'}],o=>{o={...o,mins:+o.mins,pre:+o.pre,walk:+o.walk,on:!!o.on};p?Object.assign(p,o):D.P.push({id:uid('P'),...o})})},
 log:b=>{const s=ses(b.dataset.s),au=stat({...s,log:null}).att;form(`${s.time} ${esc(prog(s.pid).name)} 수업일지`,[{k:'by',l:'강사',v:s.log?.by||s.teacher},{k:'att',l:s.manual?'출석 인원':`출석 인원(집계 ${au}명, 다르면 수정)`,t:'number',v:s.log?.att??au},{k:'content',l:'수업 내용',area:1,wide:1,v:s.log?.content},{k:'note',l:'특이사항',area:1,wide:1,v:s.log?.note}],o=>{const n=+o.att;o.att=!s.manual&&n===au?null:n;s.log=o;queue('수업일지',`${s.date} ${s.time} ${prog(s.pid).name}`)})},
 manual:()=>{if(!D.P.some(p=>p.on))return toast('먼저 프로그램을 추가해 주세요.');form('접수 없는 수업 추가',[{k:'time',l:'시작 시간',t:'time',v:'14:00'},{k:'pid',l:'프로그램',o:pOpt()},{k:'by',l:'강사'},{k:'place',l:'장소'},{k:'att',l:'출석 인원',t:'number',v:0},{k:'content',l:'수업 내용',area:1,wide:1},{k:'note',l:'특이사항',area:1,wide:1}],({time,pid,by,place,att,content,note})=>{D.S.push({id:uid('S'),date:U.day,time,pid,place,teacher:by,pre:0,walk:0,closed:true,manual:true,log:{by,content,note,att:+att}});queue('수업일지',`${U.day} ${time} 수기 수업`)})},
 sync:()=>{D.q.forEach(x=>x.ok=true);save();draw();toast('시안에서 처리만 표시했습니다. 실제 전송은 아닙니다.')},
 reset:()=>ask('예시 데이터로 되돌리기','지금까지 입력한 내용을 지우고 처음 예시로 돌아갑니다.',()=>{D=seed();U.sid=U.sidF=''},'되돌리기'),
 again:()=>{U.done=null;draw()}
};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.go){if(b.dataset.go.startsWith('survey'))U.sent=null;return go(b.dataset.go)}if(b.dataset.c){document.documentElement.dataset.c=b.dataset.c;try{localStorage.setItem(KEY+'-c',b.dataset.c)}catch{}return draw()}ACT[b.dataset.a]?.(b)});
document.addEventListener('change',e=>{const t=e.target,k=t.id;if(k==='file'){if(t.files[0])readX(t.files[0]);t.value='';return}if((k==='day'||k==='rd')&&!t.value)return;if(['day','sid','sidF','st','rd','per','sv'].includes(k)){U[k]=t.value;if(k==='day')U.sidF='';draw()}});
let qt;document.addEventListener('input',e=>{const t=e.target;if(t.dataset?.note!=null){D.notes[t.dataset.note]=t.innerText;save()}if(t.id==='q'&&!e.isComposing){U.q=t.value;clearTimeout(qt);qt=setTimeout(()=>{draw();const n=$('#q');if(n){n.focus();n.setSelectionRange(99,99)}},350)}});
document.addEventListener('compositionend',e=>{if(e.target.id==='q')e.target.dispatchEvent(new Event('input',{bubbles:true}))});
document.addEventListener('submit',e=>{const f=e.target;if(f.id==='fd')return;e.preventDefault();const o=Object.fromEntries(new FormData(f));
 if(f.id==='fapply'){const s=ses(o.sid),ph=fixP(o.phone);if(apps(s.id).some(a=>a.name===o.name.trim()&&a.phone===ph&&a.st!=='취소'))return toast('이미 신청하셨습니다. 내 순번에서 확인해 주세요.');const a=place(s,{name:o.name.trim(),phone:ph,n:+o.n,type:'현장'});if(!a)return toast('인원만큼 남은 자리가 없습니다.');U.done=a.id;queue('신청자','QR 현장 신청');draw();scrollTo(0,0)}
 if(f.id==='flook'){U.look=o.phone.replace(/\D/g,'');draw()}
 if(f.id==='fsv'){D.V.push({pid:f.dataset.p,date:today(),q:QS.map((_,i)=>+o['q'+i]),text:o.text.trim()});queue('만족도',prog(f.dataset.p).name+' 응답');U.sent=f.dataset.p;draw();scrollTo(0,0)}
 if(f.id==='fset'){Object.assign(D.set,o,{ratio:+o.ratio,mask:!!o.mask});if(!/^https?:/.test(D.set.sheet))D.set.sheet='';save();draw();toast('저장했습니다.')}});
for(const t of['dragover','dragleave','drop'])document.addEventListener(t,e=>{const d=e.target.closest?.('#drop');if(!d)return;e.preventDefault();d.classList.toggle('over',t==='dragover');if(t==='drop'&&e.dataTransfer.files[0])readX(e.dataTransfer.files[0])});
addEventListener('hashchange',()=>{draw();scrollTo(0,0)});
addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){try{D=JSON.parse(e.newValue)}catch{return}if(!dlg.open&&['board','today','wait'].includes(view()))draw()}});
try{document.documentElement.dataset.c=localStorage.getItem(KEY+'-c')||'green'}catch{document.documentElement.dataset.c='green'}
draw();
}
