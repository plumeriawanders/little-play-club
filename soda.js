// ===== Edit questions here. Each answer = [中文, English, flavour code] =====
const Q = [
  ["周末早上,你最可能?","Saturday morning, you are most likely…",[
    ["睡到自然醒","sleeping until you wake up","m"],["出门乱逛","wandering out with no plan","l"],
    ["戴着耳机发呆","staring into space with headphones","r"],["已经在做一件新事","already starting something new","c"]]],
  ["选一个座位。","Pick a seat.",[
    ["靠窗的位置","by the window","r"],["吧台中间","the middle of the counter","c"],
    ["角落的沙发","a corner sofa","s"],["门口,方便溜走","near the door, easy to leave","l"]]],
  ["朋友形容你像……","Your friends say you're like…",[
    ["一阵暖风","a warm breeze","s"],["一个惊喜","a surprise party","c"],
    ["一首慢歌","a slow song","r"],["一杯热可可","a cup of cocoa","m"]]],
  ["最想收到哪种小礼物?","Which small gift do you want?",[
    ["手写的小卡片","a handwritten card","s"],["一张拍立得","an instant photo","l"],
    ["一个怪怪的贴纸","a weird sticker","c"],["一包好吃的饼干","a good packet of biscuits","m"]]],
  ["下雨了,你会?","It starts to rain. You…",[
    ["撑伞慢慢走","walk slowly under an umbrella","r"],["跑进雨里","run out into it","l"],
    ["躲进咖啡店","duck into a café","m"],["拍一张照片","take a photo of it","s"]]]
];
// ===== Results: colour uses the site palette =====
const R = {
  r:["弹珠汽水","Ramune","#2F5BFF","#F9F0DE","安静又有点梦幻。你不吵,但心里有一整个海。","Quiet and a bit dreamy. Not loud, but there is a whole sea inside."],
  c:["樱桃可乐","Cherry Cola","#E35B4F","#F9F0DE","直接、有劲、闪闪发光。你一出现,房间就醒了。","Direct, fizzy, sparkling. The room wakes up when you walk in."],
  l:["柠檬汽水","Lemon Soda","#F7D95B","#2a2118","清爽、爱动、说走就走。你让普通的一天有了气泡。","Bright, restless, up for anything. You put bubbles in ordinary days."],
  s:["草莓牛奶汽水","Strawberry Milk Soda","#F2B6C6","#2a2118","温柔又细心。你记得别人说过的小事。","Gentle and observant. You remember the small things people say."],
  m:["奶油苏打","Cream Soda","#F9F0DE","#2a2118","温暖、可靠、很会生活。你是大家想靠近的那种人。","Warm, dependable, good at living. People like to sit near you."]
};
const $=id=>document.getElementById(id), box=$("qcard"), dots=$("dots");
let i=0, score={};
dots.innerHTML=Q.map(()=>"<i></i>").join("");

function show(){
  [...dots.children].forEach((d,n)=>d.className=n<i?"done":n===i?"now":"");
  const [zh,en,opts]=Q[i];
  box.innerHTML=`<h2 class="qzh">${zh}</h2><p class="qen">${en}</p><div class="opts">`+
    opts.map((o,n)=>`<button class="opt" data-k="${o[2]}" style="--r:${n%2?1.2:-1.2}deg"><b>${o[0]}</b><span>${o[1]}</span></button>`).join("")+`</div>`;
  box.classList.remove("in"); void box.offsetWidth; box.classList.add("in");
}
box.addEventListener("click",e=>{
  const b=e.target.closest(".opt"); if(!b) return;
  score[b.dataset.k]=(score[b.dataset.k]||0)+1;
  b.classList.add("picked");
  setTimeout(()=>{ ++i<Q.length?show():result(); },260);
});
function result(){
  [...dots.children].forEach(d=>d.className="done");
  const k=Object.keys(score).sort((a,b)=>score[b]-score[a])[0], [zh,en,bg,fg,dz,de]=R[k];
  const text=`我是「${zh}」${en}!来测测你是哪一款汽水 · The Little Play Club`;
  box.innerHTML=`<div class="can" style="--bg:${bg};--fg:${fg}"><small class="hand">你是 you are</small>
    <h2>${zh}</h2><p class="can-en">${en}</p><p>${dz}</p><p class="qen">${de}</p></div>
    <div class="actions"><button class="btn" id="again">再测一次 Again</button><button class="btn alt" id="copy">复制结果 Copy</button></div>`;
  box.classList.remove("in"); void box.offsetWidth; box.classList.add("in");
  $("again").onclick=()=>{i=0;score={};show();};
  $("copy").onclick=e=>{navigator.clipboard?.writeText(text);e.target.textContent="已复制 Copied ✓";};
}
show();
