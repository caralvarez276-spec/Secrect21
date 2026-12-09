const socket = io();
const $ = id => document.getElementById(id);
let roomCode = "", playerId = "", myDeck = [], gameState = null;
function toast(msg){$("toast").textContent=msg;$("toast").style.display="block";setTimeout(()=>$("toast").style.display="none",3000)}
function show(id){["entry","lobby","game"].forEach(x=>$(x).classList.toggle("hidden",x!==id))}
function callbackEmit(event,data){return new Promise(resolve=>socket.emit(event,data,res=>resolve(res||{})))}
function lines(id){return $(id).value.split("\n").map(x=>x.trim()).filter(Boolean)}
function remember(){try{sessionStorage.setItem("s21",JSON.stringify({roomCode,playerId}))}catch{}}
function renderPlayers(state){$("players").innerHTML=state.players.map(p=>`<div class="player"><b>${escapeHtml(p.name)}</b><span>${p.ready?"Preguntas guardadas ✓":"Preparando preguntas…"}</span></div>`).join("")}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function render(state){
  gameState=state;
  if(state.status==="waiting"){
    show("lobby");$("codeDisplay").textContent=state.code;renderPlayers(state);
    const me=state.players.find(p=>p.id===playerId);
    $("deckForm").classList.toggle("hidden",!!me?.ready);
    $("waiting").classList.toggle("hidden",!me?.ready);
  } else {
    show("game");$("status").textContent=state.message;
    $("counter").textContent=`${state.used.length} / ${state.total}`;
    renderNumbers();
    if(state.current?.revealed){
      $("revealBox").classList.remove("hidden");$("chosenNumber").textContent=state.current.number;
      $("chosenLabel").textContent=`${state.current.selectedBy} eligió`;
      $("chosenType").textContent=state.current.type;
      $("prompt").textContent=state.current.prompt;
      $("next").classList.remove("hidden");
    } else if(state.current){
      $("revealBox").classList.remove("hidden");$("chosenNumber").textContent=state.current.number;
      $("chosenLabel").textContent=`${state.current.selectedBy} eligió`;
      $("chosenType").textContent="SECRETO";
      $("prompt").textContent="La selección está lista. Pulsen revelar para descubrirla.";
      $("next").classList.add("hidden");
      if(!$("revealButton")){const b=document.createElement("button");b.id="revealButton";b.className="primary";b.textContent="Revelar ahora";b.onclick=async()=>{const r=await callbackEmit("reveal",{code:roomCode});if(r.error)toast(r.error)};$("revealBox").appendChild(b)}
    } else {$("revealBox").classList.add("hidden")}
  }
}
function renderNumbers(){
  const used=new Set(gameState.used||[]);
  const selected=gameState.current?.number;
  $("numbers").innerHTML=myDeck.map(x=>`<button class="number" data-n="${x.number}" ${used.has(x.number)||selected?"disabled":""}>${x.number}</button>`).join("");
  $("numbers").querySelectorAll("button").forEach(b=>b.onclick=async()=>{
    const r=await callbackEmit("chooseNumber",{code:roomCode,number:Number(b.dataset.n)});
    if(r.error)toast(r.error);
  });
}
$("create").onclick=async()=>{
  if(!$("adult").checked)return toast("Confirma que tienes 18 años o más.");
  const r=await callbackEmit("createRoom",{name:$("name").value,adultConfirmed:true});
  if(r.error)return toast(r.error);
  roomCode=r.code;playerId=r.playerId;remember();show("lobby");
};
$("join").onclick=async()=>{
  if(!$("adult").checked)return toast("Confirma que tienes 18 años o más.");
  const r=await callbackEmit("joinRoom",{code:$("roomCode").value,name:$("name").value,adultConfirmed:true});
  if(r.error)return toast(r.error);
  roomCode=r.code;playerId=r.playerId;remember();show("lobby");
};
$("submitDeck").onclick=async()=>{
  const truths=lines("truths"),dares=lines("dares");
  if(truths.length<3||dares.length<3)return toast("Escribe al menos 3 verdades y 3 retos.");
  if(truths.length>10||dares.length>10)return toast("Máximo 10 verdades y 10 retos por categoría.");
  const r=await callbackEmit("submitDeck",{code:roomCode,truths,dares});
  if(r.error)return toast(r.error);
  $("deckForm").classList.add("hidden");$("waiting").classList.remove("hidden");
};
$("copy").onclick=async()=>{
  const url=location.origin+location.pathname+"?sala="+roomCode;
  try{await navigator.clipboard.writeText(`¡Juega conmigo SECRETO 21! Entra aquí: ${url} y usa el código ${roomCode}`);toast("Invitación copiada. ¡Envíala por WhatsApp!")}
  catch{toast(`Comparte el enlace ${url} y el código ${roomCode}`)}
};
$("next").onclick=async()=>{const r=await callbackEmit("nextRound",{code:roomCode});if(r.error)toast(r.error)};
socket.on("state",render);
socket.on("myDeck",deck=>{myDeck=deck;renderNumbers()});
socket.on("connect",async()=>{
  let saved;try{saved=JSON.parse(sessionStorage.getItem("s21")||"null")}catch{}
  if(saved?.roomCode&&saved?.playerId){
    const r=await callbackEmit("reconnectRoom",saved);
    if(!r.error){roomCode=saved.roomCode;playerId=saved.playerId}
  }
});
const invite=new URLSearchParams(location.search).get("sala");if(invite)$("roomCode").value=invite;
