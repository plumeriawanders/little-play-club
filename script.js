// ===== Edit your missions here (zh + en) =====
const missions = [
  ["拍下今天看到的第一个红色东西。", "Photograph the first red thing you see today."],
  ["用走路代替一次搭车。", "Walk instead of riding, just once."],
  ["给朋友传一首你最近的循环歌。", "Send a friend the song on your loop."],
  ["去买一样你没试过的零食。", "Buy a snack you've never tried."],
  ["在纸上画一个小太阳。", "Draw a tiny sun on a scrap of paper."],
  ["慢慢喝完一杯茶,不看手机。", "Finish one tea without touching your phone."],
  ["找一个好看的影子,看它三分钟。", "Find a nice shadow and watch it for three minutes."]
];
const $ = (id) => document.getElementById(id);
const card = $("card");
let last = -1;
$("drawBtn").addEventListener("click", () => {
  let i;
  do { i = Math.floor(Math.random() * missions.length); } while (i === last);
  last = i;
  card.classList.remove("flip"); void card.offsetWidth;
  $("mission-zh").textContent = missions[i][0];
  $("mission-en").textContent = missions[i][1];
  card.style.setProperty("--tilt", (Math.random() * 4 - 2).toFixed(1) + "deg");
  card.classList.add("flip");
});

// "Coming soon" toast for unfinished links
const toast = $("toast");
let timer;
document.querySelectorAll("[data-soon]").forEach((el) =>
  el.addEventListener("click", (e) => {
    e.preventDefault();
    toast.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("show"), 1800);
  })
);

// The cat says something different each time you tap it
const words = ["Hi!", "Meow", "Play?", "Psst…", "Look!"];
let w = 0;
$("cat").addEventListener("click", () => {
  w = (w + 1) % words.length;
  $("bubble").textContent = words[w];
  $("cat").classList.remove("hop"); void $("cat").offsetWidth; $("cat").classList.add("hop");
});
