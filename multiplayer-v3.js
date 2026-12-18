"use strict";
(()=>{
const $=id=>document.getElementById(id);
const VERSION="v4";
const PHASES=["lobby","memory1","talk1","fact1","memory2","talk2","fact2","fact3","finalTalk","vote","result"];
const STEPS={lobby:"대기실",memory1:"기억 1 확인",talk1:"기억 1 비교",fact1:"FACT 01",memory2:"기억 2 확인",talk2:"기억 2 비교",fact2:"FACT 02",fact3:"FACT 03",finalTalk:"최종 대화",vote:"최종 투표",result:"결과"};
const NEXT={memory1:"talk1",talk1:"fact1",fact1:"memory2",memory2:"talk2",talk2:"fact2",fact2:"fact3",fact3:"finalTalk",finalTalk:"vote"};
const NEXT_LABEL={memory1:"첫 번째 목격담을 비교하는 시간",talk1:"첫 번째 단서 · 접힌 파티 사진",fact1:"두 번째 기억 확인",memory2:"두 번째 기억을 서로 비교하는 시간",talk2:"두 번째 단서 · 두 번의 금속음",fact2:"마지막 단서 · 창가의 기록",fact3:"모든 기억과 단서를 비교하는 최종 대화",finalTalk:"최종 투표"};
const ART={jar:"assets/memory/star-candy-jar.webp?v=hd2",cake:"assets/memory/red-ribbon-cake-box.webp?v=hd2",bell:"assets/memory/handbell.webp?v=hd2",glass:"assets/memory/glass-and-spoon.webp?v=hd2",party:"assets/hero/star-candy-party.webp?v=hd2",tray:"assets/memory/silver-tray.webp?v=hd2",window:"assets/memory/moonlit-window.webp?v=hd2"};
// Cards are testimony, not verified evidence. Only ONE player gets both contaminated memories.
// Neutral artwork must never certify a testimony's disputed claim.
const CORRUPTED=[
 {id:"C1",title:"비슷했던 두 리본",text:"파티가 시작되기 전 별사탕 병을 가까이서 본 기억이 나. 병에는 빨간 리본이 묶여 있었고, 케이크 상자에도 비슷한 리본이 있었던 것 같아. 두 물건을 나란히 봤던 장면은 분명해.",img:ART.window},
 {id:"C2",title:"두 번째 종소리",text:"파티가 끝나갈 무렵 작은 종이 울렸어. 조금 뒤 똑같은 종소리가 또 들렸고, 그 무렵 조명이 어두워졌지. 나는 두 번 다 종이 울렸다고 기억해.",img:ART.party}
];
const NORMAL=[
 {id:"N1",title:"케이크가 도착했을 때",text:"케이크가 도착했을 때 나는 테이블 옆에 있었어. 빨간 리본이 묶인 상자를 별사탕 병 옆에 내려놓았던 게 기억나.",img:ART.cake},
 {id:"N2",title:"파란 리본",text:"파티가 시작되기 전 별사탕 병을 가까이서 봤어. 병에는 가느다란 파란 리본이 묶여 있었지.",img:ART.window},
 {id:"N3",title:"첫 번째 종소리",text:"파티가 끝나갈 무렵 작은 종소리를 한 번 들었어. 뒤이어 비슷한 금속성 소리가 또 났지만, 두 번째 소리가 어디서 났는지는 보지 못했어.",img:ART.party},
 {id:"N4",title:"유리잔 옆에서",text:"종소리가 들릴 무렵 누군가 테이블을 정리하고 있었어. 그 근처에는 유리잔과 작은 숟가락이 놓여 있었지. 소리가 난 순간은 보지 못했어.",img:ART.glass},
 {id:"N5",title:"은색 쟁반",text:"파티 도중 별사탕 병이 은색 쟁반 위에 놓여 있는 걸 봤어. 쟁반에는 작은 유리잔도 함께 있었지.",img:ART.tray},
 {id:"N6",title:"어두워진 정원",text:"조명이 잠깐 어두워졌을 때 나는 케이크 상자 근처에 있었어. 테이블 쪽에서 누군가 움직이는 기척이 났지만 누구인지는 알 수 없었어.",img:ART.party},
 {id:"N7",title:"사라진 자리",text:"조명이 다시 밝아졌을 때 테이블 한가운데를 봤어. 조금 전까지 보이던 별사탕 병이 없어서 누가 가져간 줄 알았지.",img:ART.party},
 {id:"N8",title:"창가의 그림자",text:"정원이 어두워진 사이 창가 쪽에서 움직이는 그림자를 봤어. 누구인지, 무엇을 들고 있었는지는 알아보지 못했어.",img:ART.window},
 {id:"N9",title:"움직인 쟁반",text:"파티가 끝나갈 무렵 은색 쟁반이 테이블에서 창가 쪽으로 옮겨졌어. 누가 옮겼는지는 보지 못했지만, 처음 있던 자리는 비었어.",img:ART.tray},
 {id:"N10",title:"다시 발견된 병",text:"사라졌던 별사탕 병을 창가에서 발견했어. 병은 은색 쟁반 위에 놓여 있었고, 주변에 깨지거나 흩어진 것은 없었어.",img:ART.window}
];
const STORY=[
 "어젯밤, 작은 정원에서 별빛 파티가 열렸어. 테이블 한가운데에는 반짝이는 별사탕 병이 놓여 있었지.",
 "파티가 끝나갈 무렵 금속성 소리가 들렸고, 잠시 조명이 어두워졌어. 다시 불이 켜졌을 때 별사탕 병이 사라져 있었지.",
 "병은 얼마 뒤 창가에서 발견됐지만, 누가 옮겼는지는 아무도 확실하게 말하지 못했어. 서로의 기억을 맞춰보니, 어딘가 설명이 맞지 않았어."
];
const RULES=[
 "한 사람만 서로 다른 장면이 섞인 기억 두 개를 받아. 당사자도 자신이 그 사람인지 몰라.",
 "기억은 본인만 볼 수 있어. 기억을 그대로 말하거나, 일부를 숨기거나, 거짓말해도 괜찮아.",
 "단서 세 개를 차례로 확인하고 마지막에 기억이 뒤섞인 사람 한 명을 지목해. 거짓말을 했다는 이유만으로 정답이 되진 않아."
];
const FACTS=[
 {key:"fact1",title:"FACT 01 · 접힌 파티 사진",text:"파티가 끝나기 전에 찍힌 사진이야. 케이크 상자와 별사탕 병이 함께 보이지만, 사진이 접혀 리본이 묶인 부분은 확인하기 어려워. 보이는 장면만으로 누구의 기억이 맞는지 단정할 수 없어.",img:"assets/facts/fact-01-party-photo.webp?v=hd2",obscured:true,tag:"접힌 사진 · 리본 부분 판독 불가"},
 {key:"fact2",title:"FACT 02 · 남은 소리 기록",text:"파티 영상에는 짧은 금속성 소리가 두 차례 남아 있어. 하지만 소리가 난 물건은 화면 밖이라 보이지 않아. 두 번 들린 소리가 같은 물건에서 났는지는 아직 몰라.",img:"assets/facts/fact-02-sound.webp?v=hd2",obscured:true,tag:"음원 일부만 남음 · 소리의 출처 미확인"},
 {key:"fact3",title:"FACT 03 · 창가에서 찾은 기록",text:"창가의 은색 쟁반 위에는 파란 리본이 묶인 별사탕 병, 유리잔, 작은 숟가락이 있었어. 쟁반 옆에는 케이크 상자의 빨간 리본 조각도 남아 있었지. 파티 영상의 뒤쪽 장면에는 누군가 손종을 한 번 울리는 모습만 확인돼.",img:ART.tray,tag:"마지막 확인 기록 · 서로 다른 증거를 연결해봐"}
];
const TALK_PROMPTS={
 talk1:"각자 어떤 장면을 봤는지 물어봐. 언제, 어디서 봤는지를 확인하면 좋아.",
 talk2:"사진은 무엇을 보여주고, 무엇을 가리고 있을까? 기억과 추측을 나눠 이야기해봐.",
 finalTalk:"세 단서를 연결해봐. 기억이 어긋난 사람은 누구일까? 의심하는 이유도 함께 이야기해봐."
};
const storeKey=c=>"memory-different-"+VERSION+"-"+c;
const randBytes=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>x.toString(16).padStart(2,"0")).join("");
const codeFrom=v=>String(v||"").trim().toUpperCase().replace(/[^A-F0-9]/g,"").slice(0,8);
const cleanName=v=>String(v||"").trim().replace(/[\u0000-\u001f<>]/g,"").slice(0,12);
const textFrom=v=>String(v||"").trim().slice(0,300);
const rand=n=>{const a=new Uint32Array(1),limit=4294967296-(4294967296%n);do{crypto.getRandomValues(a)}while(a[0]>=limit);return a[0]%n};
function shuffled(a){const out=[...a];for(let i=out.length-1;i>0;i--){const j=rand(i+1);[out[i],out[j]]=[out[j],out[i]]}return out}
const hostPeerId=c=>"memory-is-different-"+VERSION+"-"+c.toLowerCase();
const knownPhase=v=>PHASES.includes(v);
let peer=null,host=false,code="",myId="",myName="",state=null,myCards=[],connections=new Map(),hostConn=null;
let retryTimer=null,retryAttempts=0,heartbeat=null,connectTimeout=null,disconnecting=false,modalMode=null;
let lastPhase="",lastError="",joining=false,voteSelection=null,sessionToken="",viewChats=0,restoringHost=false,hostRestoreAttempts=0,hostRestoreTimer=null;
const clone=o=>JSON.parse(JSON.stringify(o));
function loadSession(c){try{return JSON.parse(sessionStorage.getItem(storeKey(c))||"null")}catch(e){return null}}
function saveSession(){
 if(!code||!sessionToken)return;
 const item={mode:host?"host":"guest",name:myName,token:sessionToken,code};
 if(host&&state)item.state=state;
 if(!host&&myCards.length)item.cards=myCards;
 try{sessionStorage.setItem(storeKey(code),JSON.stringify(item))}catch(e){console.warn("Cannot save session",e)}
}
function clearSession(){try{sessionStorage.removeItem(storeKey(code))}catch(e){}}
function status(text,kind=""){const box=$("status");box.textContent=text;box.className="status "+kind}
function showRoom(){ $("landing").hidden=true;$("room").hidden=false;$("leaveRoom").hidden=false;$("modal").close?.(); $("roomCode").textContent="방 코드 "+code; }
function showLanding(){ $("landing").hidden=false;$("room").hidden=true;$("leaveRoom").hidden=true }
function openDialog(mode){
 modalMode=mode;
 $("dialogTitle").textContent=mode==="host"?"새 파티방 만들기":"친구의 파티방 입장하기";
 $("dialogSubmit").textContent=mode==="host"?"방 만들기":"이 방으로 입장하기";
 $("joinCodeField").hidden=mode==="host";
 const saved=loadSession(codeFrom(new URLSearchParams(location.search).get("room")));
 if(saved?.name)$("dialogName").value=saved.name;
 if(mode==="guest")$("dialogCode").value=codeFrom(new URLSearchParams(location.search).get("room"))||$("dialogCode").value;
 $("dialogSubmit").disabled=false;
 if(!$("modal").open)$("modal").showModal();$("dialogName").focus();
}
function closeDialog(){if($("modal").open)$("modal").close()}
function renderNotice(){const bar=$("notice");if(!state||state.phase==="lobby"){bar.textContent="3~6명이 모이면 방장이 시작할 수 있어.";return}
 if(state.phase==="result"){bar.textContent="🎉 모두의 기억을 비교했어. 방장이 새 판을 시작할 수 있어.";return}
 const ready=state.ready||[];
 const total=state.players?.length||0;
 if(state.phase==="vote"){const voteIds=state.voted||Object.keys(state.votes||{});const submitted=voteIds.length;bar.textContent=voteIds.includes(myId)?"✅ 투표 완료! 다른 참가자 "+(total-submitted)+"명을 기다리고 있어.":"최종 투표 중 · "+submitted+"/"+total+"명 투표 완료. 한 명을 골라 확정해줘.";return}
 const label=NEXT_LABEL[state.phase]||"다음 단계";
 const remaining=state.players.filter(p=>!ready.includes(p.id));
 const mine=ready.includes(myId);
 if(mine){bar.textContent="✅ 준비 완료 · "+ready.length+"/"+total+"명 확인했어. "+(remaining.length?remaining.map(p=>p.name).join(", ")+" 기다리는 중. ":"")+"다음: "+label+"."}
 else {bar.textContent="현재 "+ready.length+"/"+total+"명 준비 완료. 준비 버튼을 누르면 다음 단계로 이동할 수 있어. 다음: "+label+"."}
}
function node(tag,className="",txt){const e=document.createElement(tag);if(className)e.className=className;if(txt!==undefined)e.textContent=txt;return e}
function button(text,action,style="primary"){const b=node("button","btn "+style,text);b.type="button";b.addEventListener("click",action);return b}
function section(label,title,subtitle){$("stage").textContent=label;$("title").textContent=title;$("description").textContent=subtitle}
function clickableImage(url,alt,cls){const b=node("button","imageZoom");b.type="button";b.setAttribute("aria-label",alt+" · 크게 보기");const img=node("img",cls);img.src=url;img.alt=alt;img.loading="lazy";b.append(img);b.addEventListener("click",()=>openImage(url,alt));return b}
function openImage(src,alt,obscured=false){$("zoomImg").src=src;$("zoomImg").alt=alt;$("zoomCaption").textContent=alt;$("zoomImg").className=obscured?"evidenceBlur":"";$("zoomMask").hidden=!obscured;$("zoom").showModal()}
function evidenceImage(f){
 // Early evidence is intentionally incomplete, including the enlarged image.
 // Do not uncover its illustration when clicked: the written record is authoritative.
 const b=node("button","imageZoom"+(f.obscured?" evidenceFrame":""));
 b.type="button";b.setAttribute("aria-label",f.title+" · "+(f.obscured?"일부를 가린":"확대된")+" 자료 보기");
 const img=node("img","factImg"+(f.obscured?" evidenceBlur":""));img.src=f.img;img.alt=f.title+" 관련 삽화";img.loading="lazy";
 b.append(img);
 if(f.obscured)b.append(node("span","evidenceSeal",f.tag));
 b.addEventListener("click",()=>openImage(f.img,f.title+" · "+f.tag,f.obscured));
 return b;
}
function factUI(f,mini=false){const c=node("div",mini?"factTile":"factFull");c.append(node("h3","",f.title),evidenceImage(f),node("p","",f.text));if(!mini&&f.obscured)c.append(node("p","minor","자료 속 일부가 가려져 있어. 보이는 내용 외에는 확실한 사실로 취급하지 마."));return c}
function memoryUI(card,i){const c=node("div","memory");c.append(clickableImage(card.img,"기억 "+(i+1)+" 삽화","memoryImg"));const d=node("div");d.append(node("span","kicker","나의 기억 "+(i+1)),node("h3","memoryTitle",card.title||"목격한 장면"),node("p","memoryText",card.text));c.append(d);return c}
function storyPanel(compact=false){
 const box=node("div","storyPanel"+(compact?" compact":""));
 box.append(node("span","kicker","CASE 01 · 사라진 별사탕"),node("h3","","어젯밤, 별빛 파티에서"));
 STORY.forEach(t=>box.append(node("p","storyPara",t)));
 return box;
}
function rulesPanel(){
 const box=node("div","rulesPanel");box.append(node("h3","","무엇을 하면 될까?"));
 RULES.forEach((r,i)=>box.append(node("p","ruleLine",(i+1)+". "+r)));
 return box;
}
function canSend(x){return Boolean(x&&x.open)}
function transmit(c,m){try{if(canSend(c))c.send(m)}catch(e){console.warn(e)}}
function sendTo(id,data){if(id===myId){if(data.type==="cards"){myCards=data.cards;saveSession()}return}transmit(connections.get(id),data)}
function push(){
 if(!host||!state)return;
 const publicState={phase:state.phase,players:state.players.map(p=>({id:p.id,name:p.name,online:p.online})),hostId:state.hostId,ready:[...state.ready],voted:Object.keys(state.votes||{}),chat:(state.chat||[]).slice(-90),result:state.result||null};
 state.players.forEach(p=>{if(p.id!==myId)sendTo(p.id,{type:"state",state:publicState})});
 saveSession();render();
}
function refreshPrivate(){if(!state?.dealt)return;state.players.forEach(p=>{const cards=state.dealt[p.id];if(cards)sendTo(p.id,{type:"cards",cards})})}
function chatMessage(m){const row=node("div","msg");row.append(node("b","",m.name+" · "),node("span","",m.text));return row}
function renderChat(){
 const rows=(state?.chat||[]).slice(-90);
 const log=$("messages");
 const nearBottom=log.scrollHeight-log.scrollTop-log.clientHeight<85;
 log.replaceChildren(...rows.map(chatMessage));
 if(nearBottom||viewChats===0)log.scrollTop=log.scrollHeight;
 viewChats=rows.length;
 const chatReady=Boolean(state&&(host||canSend(hostConn)));
 $("chatText").disabled=!chatReady;$("sendChat").disabled=!chatReady;
}
function renderPeople(){
 const w=$("participants");w.innerHTML="";
 const total=state.players.length;
 $("peopleCount").textContent=total+" / 6";
 const ready=state.ready||[],voted=state.voted||Object.keys(state.votes||{});
 state.players.forEach(p=>{
  const c=node("div","participant");
  c.append(node("span","",p.name+(p.id===myId?" · 나":"")+(p.id===state.hostId?" ★":"")));
  const tag=state.phase==="lobby"?"참가 중":state.phase==="vote"?(voted.includes(p.id)?"투표 완료":"투표 전"):ready.includes(p.id)?"준비 완료":"대기 중";
  c.append(node("span",p.online===false?"연결 복구 중":tag));
  w.append(c)
 });
}
function readyButton(label){
 const ready=state.ready||[];
 const b=button(ready.includes(myId)?"✅ 준비 완료 · 기다리는 중":label,()=>emit({type:"ready"}));
 b.disabled=ready.includes(myId)||!state.players.find(p=>p.id===myId);
 $("actions").append(b);
}
function render(){
 if(!state)return;
 showRoom();
 $("roomCode").textContent="방 코드 "+code;
 renderPeople();renderChat();renderNotice();
 const body=$("content"),actions=$("actions");body.replaceChildren();actions.replaceChildren();
 const phase=state.phase;const total=state.players.length;
 if(phase==="lobby"){
  section("WAITING ROOM","사라진 별사탕","함께 파티에 모인 사람들이 모두 자신의 기억을 진실이라고 믿고 있어. 먼저 사건과 규칙을 읽고, 친구들과 이야기해봐.");
  body.append(storyPanel(),rulesPanel());
  const div=node("div","invite");div.append(node("b","","친구 초대하기"));
  const link=node("input","shareField");link.readOnly=true;link.value=location.origin+location.pathname+"?room="+code;link.setAttribute("aria-label","초대 링크");div.append(link);
  div.append(node("p","minor","방 코드 "+code+" · 링크를 보내거나 코드만 알려줘. 방장은 이 화면을 열어둬야 해."));
  body.append(div);
  actions.append(button("초대 링크 복사",()=>{const v=link.value;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(v).then(()=>status("초대 링크를 복사했어.","good")).catch(()=>{link.select();status("링크 입력창을 선택했어. 복사해줘.","warn")});else{link.select();status("링크가 선택됐어. 복사해서 보내줘.","warn")}},"soft"));
  if(host){const b=button("게임 시작 · "+total+"명",()=>emit({type:"start"}));b.disabled=total<3||total>6||state.players.some(p=>p.online===false);actions.append(b)}
 }else if(phase==="memory1"||phase==="memory2"){
  const second=phase==="memory2";
  section(second?"MEMORY 02":"MEMORY 01",second?"두 번째 기억을 확인해":"첫 번째 목격담을 확인해","이 카드에 적힌 것은 네가 사실이라고 믿는 기억이야. 그대로 말하거나 숨기거나 거짓말해도 돼. 그림은 분위기 삽화이니 문장을 기준으로 이야기해.");
  if(!second)body.append(storyPanel(true));
  const cards=second?myCards.slice(0,2):myCards.slice(0,1);cards.forEach((card,i)=>body.append(memoryUI(card,i)));
  if(!cards.length)body.append(node("p","minor","비밀 카드를 불러오는 중이야. 연결 상태를 확인해줘."));
  const b=button((state.ready||[]).includes(myId)?"✅ 기억 확인 완료":"기억 확인 완료",()=>emit({type:"ready"}));
  b.disabled=(state.ready||[]).includes(myId)||cards.length<(second?2:1);actions.append(b);
 }else if(["talk1","talk2","finalTalk"].includes(phase)){
  section(phase==="talk1"?"ROUND 1":phase==="talk2"?"ROUND 2":"FINAL TALK",phase==="talk1"?"첫 번째 목격담을 비교해봐":phase==="talk2"?"두 번째 기억까지 비교해봐":"세 가지 단서를 모두 비교해봐",TALK_PROMPTS[phase]);
  body.append(node("p","talkTip","💬 이야기 주제 · "+TALK_PROMPTS[phase]));
  myCards.slice(0,phase==="talk1"?1:2).forEach((card,i)=>body.append(memoryUI(card,i)));
  if(phase==="finalTalk"){
   const wrap=node("div","factGrid");FACTS.forEach(f=>wrap.append(factUI(f,true)));body.append(node("h3","subheading","확인한 단서 3개"),wrap);
  }else if(phase==="talk2"){body.append(node("h3","subheading","지금까지 공개된 단서"),factUI(FACTS[0],true))}
  readyButton(phase==="talk1"?"FACT 01 공개 준비":phase==="talk2"?"FACT 02 공개 준비":"투표할 준비 완료");
 }else if(phase.startsWith("fact")){
  const index=Number(phase.slice(-1))-1,f=FACTS[index];
  section("FACT 0"+(index+1),f.title,index<2?"일부가 가려진 기록이야. 확실히 보이는 사실과 추측을 구분해서 이야기해봐.":"마지막 단서야. 앞선 기억과 비교하되, 누가 오염자인지는 너희가 판단해야 해.");
  body.append(factUI(f));
  readyButton("단서 확인했어");
 }else if(phase==="vote"){
  section("FINAL VOTE","누구의 기억이 뒤섞였을까?","한 명의 두 기억만 실제 사건과 어긋나 있어. 누군가 거짓말했더라도 그 자체가 정답은 아니야. 자신도 선택할 수 있어.");
  body.append(node("p","talkTip","마지막으로 서로의 주장과 증거를 비교해봐. 정답을 고르면 변경할 수 없어."));
  const voted=state.voted||Object.keys(state.votes||{});
  if(!voted.includes(myId)){
   const grid=node("div","votes");
   state.players.forEach(p=>{const b=button(p.name,()=>{voteSelection=p.id;for(const c of grid.children)c.classList.remove("chosen");b.classList.add("chosen");$("confirmVote").disabled=false},"voteChoice");grid.append(b)});
   body.append(grid);
   const confirm=button("이 사람으로 확정",()=>{if(voteSelection)emit({type:"vote",target:voteSelection})});
   confirm.id="confirmVote";confirm.disabled=true;actions.append(confirm);
  }else body.append(node("p","waitNote","✅ 투표했어. 나머지 참가자의 투표가 끝나면 결과를 함께 볼 수 있어."));
 }else if(phase==="result"){
  section("RESULT","뒤섞인 기억의 주인은…","이번 파티의 기억을 함께 확인해봐.");
  const result=state.result||{corruptedName:"집계 중",votes:[]};
  body.append(node("h2","winner",result.corruptedName));
  body.append(node("h3","subheading","그날 밤 실제로 일어난 일"));
  body.append(node("p","story","케이크가 도착했을 때 테이블에는 은색 쟁반과 별사탕 병이 있었어. 별사탕 병의 리본은 파란색, 케이크 상자의 리본은 빨간색이었지."));
  body.append(node("p","story","파티가 끝나갈 무렵 손종이 한 번 울렸어. 그 뒤에 들린 비슷한 금속음은 숟가락이 유리잔에 닿은 소리였어. 그래서 누군가는 종이 두 번 울린 것으로 기억했지."));
  body.append(node("p","story","누군가 케이크 자리를 만들려고 은색 쟁반을 창가로 옮겼고, 그 위에 있던 별사탕 병도 함께 이동했어. 병은 도난당하지 않았어. 누가 쟁반을 옮겼는지는 끝내 밝혀지지 않았지만, 그 행동이 이번 기억의 혼란을 만들었어."));
  body.append(node("p","story","기억이 뒤섞인 사람은 케이크 상자의 빨간 리본을 병의 리본으로, 두 번째 금속음을 종소리로 기억했어. 기억과 달리 거짓말은 누구나 할 수 있었으니, 실제 카드가 오염된 사람을 찾는 게 핵심이야."));
  const votes=node("div","voteResults");(result.votes||[]).forEach(v=>votes.append(node("div","participant",v.from+" → "+v.to)));body.append(votes);
  if(host)actions.append(button("같은 멤버로 다시 플레이",()=>emit({type:"restart"})));
 }
 if(host&&phase!=="lobby"&&phase!=="result")actions.append(button("판 중단 · 대기실로",()=>{if(confirm("진행 중인 판을 중단하고 대기실로 돌아갈까?"))emit({type:"lobby"})},"soft"));
}
function validate(msg){try{return Boolean(msg&&typeof msg==="object"&&JSON.stringify(msg).length<=64000)}catch(e){return false}}
function validateCommand(msg){try{return validate(msg)&&JSON.stringify(msg).length<=2000}catch(e){return false}}
function handleCommand(id,msg){
 if(!host||!state||!validateCommand(msg))return;
 const p=state.players.find(p=>p.id===id);if(!p)return;
 const phase=state.phase;
 if(msg.type==="start"&&id===state.hostId&&phase==="lobby"&&state.players.length>=3&&state.players.length<=6&&state.players.every(p=>p.online!==false)){deal();changePhase("memory1");return}
 if(msg.type==="restart"&&id===state.hostId&&phase==="result"){state.chat=[];state.result=null;deal();changePhase("memory1");return}
 if(msg.type==="lobby"&&id===state.hostId&&phase!=="lobby"){state.ready=[];state.votes={};state.result=null;state.dealt={};myCards=[];changePhase("lobby");return}
 if(msg.type==="ready"&&NEXT[phase]&&!state.ready.includes(id)){state.ready.push(id);if(state.ready.length===state.players.length)changePhase(NEXT[phase]);else push();return}
 if(msg.type==="chat"){const t=textFrom(msg.text);if(!t)return;state.chat.push({name:p.name,text:t});state.chat=state.chat.slice(-90);push();return}
 if(msg.type==="vote"&&phase==="vote"&&!state.votes[id]&&state.players.some(p=>p.id===msg.target)){state.votes[id]=msg.target;if(Object.keys(state.votes).length===state.players.length)finish();else push()}
}
function deal(){
 const n=state.players.length;
 // For all party sizes 3–6, retain a core testimony about ribbon, sound and location.
 // Remaining cards introduce uncertainty rather than contradictions.
 const core=[NORMAL[0],NORMAL[2],NORMAL[4],NORMAL[8]];
 const extras=shuffled(NORMAL.filter(c=>!core.includes(c)));
 const normal=shuffled(core.concat(extras.slice(0,(n-1)*2-core.length)));
 const bad=rand(n);
 state.corruptedId=state.players[bad].id;state.dealt={};let k=0;
 state.players.forEach(p=>{state.dealt[p.id]=p.id===state.corruptedId?shuffled(CORRUPTED):[normal[k++],normal[k++]]});
 refreshPrivate();saveSession();
}
function changePhase(phase){if(!knownPhase(phase))return;state.phase=phase;state.ready=[];if(phase==="vote")state.votes={};voteSelection=null;push()}
function finish(){
 const id=state.corruptedId;
 state.result={corruptedName:state.players.find(p=>p.id===id)?.name||"알 수 없음",votes:Object.entries(state.votes).map(([from,to])=>({from:state.players.find(p=>p.id===from)?.name||"?",to:state.players.find(p=>p.id===to)?.name||"?"}))};
 changePhase("result");
}
function emit(msg){
 if(!state)return false;
 if(host){handleCommand(myId,msg);return true}
 if(!canSend(hostConn)){status("방장과 재연결 중이야. 연결 후 다시 보내줘.","warn");return false}
 transmit(hostConn,msg);return true;
}
function acceptState(msg){
 if(!validate(msg))return;
 if(msg.type==="reject"){rejectJoin(msg.message||"입장할 수 없는 방이야.");return}
 if(msg.type==="cards"&&Array.isArray(msg.cards)&&msg.cards.length===2){myCards=msg.cards;saveSession();render();return}
 if(msg.type==="state"&&msg.state&&knownPhase(msg.state.phase)){
  if(!Array.isArray(msg.state.players)||!msg.state.players.some(p=>p.id===myId))return;
  const wasPhase=state?.phase;state=msg.state;lastPhase=state.phase;
  if(wasPhase!==state.phase)voteSelection=null;
  saveSession();render();status("실시간 연결됨 · "+STEPS[state.phase],"good");
 }
}
function rejectJoin(reason){
 disconnecting=true;stopRetry();
 const old=peer;peer=null;hostConn=null;state=null;
 try{old?.destroy()}catch(e){}
 clearSession();disconnecting=false;
 history.replaceState(null,"",location.pathname);
 showLanding();$("dialogCode").value=code;openDialog("guest");
 $("dialogName").value=myName;
 status(reason+" · 닉네임이나 방 코드를 확인해줘.","warn");
}
function stopRetry(){if(retryTimer)clearTimeout(retryTimer);retryTimer=null;if(connectTimeout)clearTimeout(connectTimeout);connectTimeout=null}
function scheduleReconnect(message){
 if(host||disconnecting)return;
 $("chatText").disabled=true;$("sendChat").disabled=true;
 retryAttempts++;
 status(retryAttempts>5?"방 "+code+"에 연결하지 못했어. 방장 창이 열려 있는지 코드가 맞는지 확인해줘. 자동으로 다시 시도 중…":message+" · 자동 재연결 중…","warn");
 if(retryTimer)return;
 const ms=Math.min(8000,800+retryAttempts*600);
 retryTimer=setTimeout(()=>{
  retryTimer=null;
  if(!peer||peer.destroyed){peer=null;startGuestPeer();return}
  if(peer.disconnected){try{peer.reconnect()}catch(e){}}
  connectToHost();
 },ms);
}
function connectToHost(){
 if(host||disconnecting||!peer||peer.destroyed)return;
 if(peer.disconnected){scheduleReconnect("서버 재연결 대기 중");return}
 if(hostConn){try{hostConn.close()}catch(e){}hostConn=null}
 let c;try{c=peer.connect(hostPeerId(code),{reliable:true,serialization:"json"})}catch(e){scheduleReconnect("연결 시도에 실패했어");return}
 hostConn=c;let settled=false;
 connectTimeout=setTimeout(()=>{if(!settled&&hostConn===c){try{c.close()}catch(e){}scheduleReconnect("방장이 연결되지 않아")}},11000);
 c.on("open",()=>{settled=true;clearTimeout(connectTimeout);retryAttempts=0;transmit(c,{type:"hello",name:myName,token:sessionToken});status("방장에게 연결됐어. 방 입장 확인 중…")});
 c.on("data",m=>{if(hostConn!==c)return;acceptState(m)});
 c.on("close",()=>{if(hostConn!==c)return;scheduleReconnect("연결이 잠시 끊겼어")});
 c.on("error",()=>{if(hostConn!==c)return;scheduleReconnect("방 연결에 문제가 생겼어")});
}
function onPeerError(e){
 const type=e?.type||"network";
 if(host){
  if(type==="unavailable-id"&&restoringHost){
    if(hostRestoreAttempts>=12){status("이전 방 주소를 아직 복구하지 못했어. 새 방을 만들어야 할 수 있어.","warn");return}
    status("이전 방 주소가 아직 해제되지 않았어. 다시 복구를 시도할게 ("+(hostRestoreAttempts+1)+"/12).","warn");
    const old=peer;peer=null;try{old?.destroy()}catch(e){}
    clearTimeout(hostRestoreTimer);hostRestoreTimer=setTimeout(()=>createRestoredPeer(),2000+hostRestoreAttempts*500);return;
  }
  if(["network","socket-error","socket-closed","server-error"].includes(type)&&state){
    if(hostRestoreAttempts>=12){status("연결이 반복해서 실패했어. 안정적인 네트워크로 다시 접속해줘.","warn");return}
    status("방장 연결에 문제가 생겼어 ("+type+"). 방을 복구할게.","warn");
    restoringHost=true;
    const old=peer;peer=null;try{old?.destroy()}catch(e){}
    clearTimeout(hostRestoreTimer);hostRestoreTimer=setTimeout(()=>createRestoredPeer(),2000);
    return;
  }
  if(type==="unavailable-id")status("같은 코드가 아직 사용 중이야. 잠시 후 다시 시도하거나 새 방을 만들어줘.","warn");
  else status("연결 서버 오류 ("+type+"). 네트워크 상태를 확인해줘.","warn");
  return
 }
 if(type==="peer-unavailable"){scheduleReconnect("방장 연결을 찾지 못했어");return}
 if(type==="unavailable-id"){status("내 접속 ID가 사용 중이야. 연결을 복구하는 중…","warn");return}
 scheduleReconnect("실시간 연결 서버 오류 ("+type+")");
}
function commonPeerEvents(p){
 p.on("error",onPeerError);
 p.on("disconnected",()=>{
  status("연결 서버와 통신이 끊겼어. 재연결을 시도할게.","warn");
  try{p.reconnect()}catch(e){}
  if(host)setTimeout(()=>{
   if(peer!==p||!p.disconnected||p.destroyed||!state)return;
   if(hostRestoreAttempts>=12){status("연결 서버 복구가 어려워. 새 방으로 시도해줘.","warn");return}
   restoringHost=true;peer=null;try{p.destroy()}catch(e){}
   createRestoredPeer();
  },10000);
 });
}
function beginHost(){
 if(peer)return;
 code=randBytes(4).toUpperCase();myId=randBytes(16);sessionToken=myId;host=true;
 const name=cleanName($("dialogName").value);if(!name){status("닉네임을 입력해줘.","warn");return}myName=name;
 state={phase:"lobby",hostId:myId,players:[{id:myId,name,online:true}],ready:[],votes:{},chat:[],result:null,dealt:{},corruptedId:null};
 $("dialogSubmit").disabled=true;
 if(typeof Peer==="undefined"){status("실시간 연결 기능을 불러오지 못했어. 네트워크를 확인해줘.","warn");$("dialogSubmit").disabled=false;return}
 const p=new Peer(hostPeerId(code));peer=p;commonPeerEvents(p);
 p.on("open",()=>{saveSession();history.replaceState(null,"",location.pathname+"?room="+code);closeDialog();status("방이 만들어졌어! 친구에게 링크를 보내줘.","good");showRoom();render()});
 p.on("connection",attachHost);
}
function restoreHost(saved){
 host=true;code=saved.code;myId=saved.token;sessionToken=myId;myName=saved.name;state=saved.state;
 if(!state||!state.players?.length||!knownPhase(state.phase)){status("이전 방 정보를 복구할 수 없어. 새 방을 만들어줘.","warn");clearSession();return}
 if(state.dealt?.[myId])myCards=state.dealt[myId];
 state.players.forEach(p=>{p.online=p.id===myId});
 $("dialogSubmit").disabled=true;
 restoringHost=true;hostRestoreAttempts=0;createRestoredPeer();
}
function createRestoredPeer(){
 hostRestoreAttempts++;
 const p=new Peer(hostPeerId(code));peer=p;commonPeerEvents(p);
 status("기존 방을 복구하고 있어…");
 p.on("open",()=>{restoringHost=false;hostRestoreAttempts=0;closeDialog();status("방을 복구했어. 참가자들의 재연결을 기다리고 있어.","good");render();saveSession()});
 p.on("connection",attachHost);
}
function attachHost(c){
 c.on("open",()=>{});
 c.on("data",msg=>{
  if(!validateCommand(msg))return;
  const existing=state.players.find(p=>p.id===msg.token);
  if(!c._playerToken){
   if(msg.type!=="hello")return;
   const token=String(msg.token||"");
   const name=cleanName(msg.name);
   if(!/^[a-f0-9]{32}$/i.test(token)||!name){transmit(c,{type:"reject",message:"입장 정보가 올바르지 않아."});return}
   let player=state.players.find(p=>p.id===token);
   if(player){
    if(player.name!==name){transmit(c,{type:"reject",message:"입장 정보가 일치하지 않아."});return}
   }else{
    if(state.phase!=="lobby"){transmit(c,{type:"reject",message:"게임이 진행 중이야. 다음 판을 기다려줘."});return}
    if(state.players.length>=6){transmit(c,{type:"reject",message:"방에 이미 6명이 있어."});return}
    if(state.players.some(p=>p.name===name)){transmit(c,{type:"reject",message:"같은 닉네임이 있어. 다른 이름을 입력해줘."});return}
    player={id:token,name,online:true};state.players.push(player)
   }
   const old=connections.get(token);if(old&&old!==c){try{old.close()}catch(e){}}
   connections.set(token,c);c._playerToken=token;player.online=true;
   if(state.dealt?.[token])sendTo(token,{type:"cards",cards:state.dealt[token]});
   push();return;
  }
  if(msg.type==="hello")return;
  if(c._playerToken&&!playerOfToken(c._playerToken))return;
  if(c._playerToken)handleCommand(c._playerToken,msg);
 });
 c.on("close",()=>{
  const token=c._playerToken;if(!token||connections.get(token)!==c)return;
  connections.delete(token);
  const p=state?.players.find(x=>x.id===token);
  if(p){p.online=false;push()}
 });
 c.on("error",()=>{});
}
function playerOfToken(id){return state?.players.find(p=>p.id===id)}
function beginGuest(){
 if(peer)return;
 const c=codeFrom($("dialogCode").value),name=cleanName($("dialogName").value);
 if(!/^[A-F0-9]{8}$/.test(c)){status("8자리 방 코드를 입력해줘.","warn");return}
 if(!name){status("닉네임을 입력해줘.","warn");return}
 host=false;code=c;myName=name;
 const saved=loadSession(code);
 sessionToken=saved?.mode==="guest"&&saved?.name===name?saved.token:randBytes(16);
 myId=sessionToken;myCards=saved?.mode==="guest"&&saved?.token===myId?saved.cards||[]:[];
 saveSession();$("dialogSubmit").disabled=true;
 if(typeof Peer==="undefined"){status("실시간 연결 기능이 로드되지 않았어. 네트워크나 콘텐츠 차단을 확인해줘.","warn");$("dialogSubmit").disabled=false;return}
 startGuestPeer();
}
function startGuestPeer(){
 if(peer&&!peer.destroyed)return;
 const p=new Peer();peer=p;commonPeerEvents(p);
 p.on("open",()=>{if(peer!==p)return;closeDialog();history.replaceState(null,"",location.pathname+"?room="+code);showRoom();status("방 "+code+"에 연결하고 있어…");connectToHost()});
}
function restoreGuest(saved){
 host=false;code=saved.code;sessionToken=saved.token;myId=sessionToken;myName=saved.name;myCards=saved.cards||[];
 status("이전 방에 다시 입장하고 있어…");showRoom();
 startGuestPeer();
}
function startFromDialog(e){e.preventDefault();if(peer)return;if(modalMode==="host")beginHost();else beginGuest()}
function resetToLanding(){
 stopRetry();disconnecting=true;clearTimeout(hostRestoreTimer);restoringHost=false;
 try{hostConn?.close();peer?.destroy()}catch(e){}
 peer=null;state=null;host=false;myCards=[];connections.clear();sessionToken="";disconnecting=false;clearSession();history.replaceState(null,"",location.pathname);
 showLanding();status("새 방을 만들거나 친구의 방 코드로 입장해봐.","good");
}
$("createRoom").addEventListener("click",()=>openDialog("host"));
$("enterRoom").addEventListener("click",()=>openDialog("guest"));
$("dialogForm").addEventListener("submit",startFromDialog);
$("dialogCancel").addEventListener("click",closeDialog);
$("modal").addEventListener("click",e=>{if(e.target===$("modal"))closeDialog()});
$("zoomClose").addEventListener("click",()=>$("zoom").close());
$("zoom").addEventListener("click",e=>{if(e.target===$("zoom"))$("zoom").close()});
$("chatForm").addEventListener("submit",e=>{e.preventDefault();const t=textFrom($("chatText").value);if(!t||!state)return;if(emit({type:"chat",text:t}))$("chatText").value=""});
$("leaveRoom").addEventListener("click",()=>{if(confirm("이 방에서 나갈까? 진행 중이라면 다시 들어와야 해."))resetToLanding()});
window.addEventListener("pagehide",()=>{saveSession()});
function init(){
 const c=codeFrom(new URLSearchParams(location.search).get("room"));if(c&&/^[A-F0-9]{8}$/.test(c)){
  const saved=loadSession(c);
  if(saved&&saved.code===c&&saved.token&&saved.name){if(saved.mode==="host")restoreHost(saved);else restoreGuest(saved)}
  else{$("dialogCode").value=c;openDialog("guest");status("친구가 보낸 초대 링크야. 닉네임을 입력해줘.","good")}
 }else status("새 방 만들기 또는 받은 코드로 입장하기를 선택해줘.","good");
}
init();
})();
