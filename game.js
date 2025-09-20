// ====== 游戏状态 ======
const state = {treasury:50000, health:100, fengyi:0, quanshu:0, cailue:0, wupo:0, minxin:0, junli:0, hour:0, day:1, season:"春"};

// ====== NPC ======
const npcs = [
  {name:"萧澜",role:"侍君",like:50,loyal:70},
  {name:"顾寒",role:"将军",like:30,loyal:80},
  {name:"苏婉",role:"才人",like:60,loyal:50},
  {name:"陆辰",role:"谋士",like:40,loyal:60},
  {name:"谢无歌",role:"乐师",like:70,loyal:40},
  {name:"沈霖",role:"侍卫",like:35,loyal:85},
  {name:"容锦",role:"宰相",like:20,loyal:90},
  {name:"花辞",role:"舞姬",like:80,loyal:30}
];

// ====== 时辰 ======
const hours=["寅时","巳时","午时","申时","酉时","亥时"];

// ====== 事件池 ======
const events = {
  "寅时":[
    {id:"yin_01",story:"登基大典，百官齐集。礼乐声中，众臣等待你的开口。",npc:"萧澜", 
     options:[
       {text:"微笑致辞，展现仁德（凤仪+20，民心+15）",eff:{fengyi:20,minxin:15}},
       {text:"冷峻肃然，彰显威仪（权术+20，武魄+10，民心-5）",eff:{quanshu:20,wupo:10,minxin:-5}},
       {text:"简洁发言，直入正题（才略+15，民心+5）",eff:{cailue:15,minxin:5}},
       {text:"沉默不语，展现权威（民心-20，权术+10）",eff:{minxin:-20,quanshu:10}}
     ]},
    {id:"yin_02",story:"沈霖奏报：宫门卫兵紧张，是否加派？",npc:"沈霖", 
     options:[
       {text:"增派侍卫，严防不测（军力+20，民心-5）",eff:{junli:20,minxin:-5}},
       {text:"维持原状，以安百姓（民心+20，军力-10）",eff:{minxin:20,junli:-10}},
       {text:"派遣密探，观察动向（才略+10，民心+5）",eff:{cailue:10,minxin:5}},
       {text:"直接命令，减少浪费（武魄+10，忠诚-5）",eff:{wupo:10,npcLoyal:{name:"沈霖",delta:-5}}}
     ]}
  ],
  "巳时":[
    {id:"si_01",story:"百官齐奏：边境干旱，百姓无粮。",npc:"顾寒", 
     options:[
       {text:"拨银赈灾（民心+30，国库-2000）",eff:{minxin:30,treasury:-2000}},
       {text:"严令地方自筹（才略+10，民心-15）",eff:{cailue:10,minxin:-15}},
       {text:"推行义仓制度（民心+20，国库-500）",eff:{minxin:20,treasury:-500}},
       {text:"等待自然回暖，节约财政（国库+1000，民心-5）",eff:{treasury:1000,minxin:-5}}
     ]},
    {id:"si_02",story:"容锦进言：库银有盈余，可修建水渠。",npc:"容锦", 
     options:[
       {text:"允准修渠（才略+15，民心+20，国库-3000）",eff:{cailue:15,minxin:20,treasury:-3000}},
       {text:"暂缓施行（权术+10，民心-5）",eff:{quanshu:10,minxin:-5}},
       {text:"增强边防，防止敌人借机扰乱（军力+20，民心+5）",eff:{junli:20,minxin:5}},
       {text:"修建文化中心，提升文化声望（凤仪+10，民心+10）",eff:{fengyi:10,minxin:10}}
     ]}
  ]
};

// ====== 渲染与逻辑 ======
function render(){
  const hourName=hours[state.hour];
  const pool = events[hourName];
  const ev = pool[Math.floor(Math.random()*pool.length)];
  document.getElementById("time").textContent=hourName+" · 第"+state.day+"日";
  document.getElementById("story").textContent=ev.story;
  const npcBox = document.getElementById("npcBox");
  if (ev.npc) {
    const npc = npcs.find(n => n.name === ev.npc);
    npcBox.textContent = `${npc.name}（${npc.role}） 好感:${npc.like} 忠诚:${npc.loyal}`;
  } else npcBox.textContent = "";
  const optBox = document.getElementById("options");
  optBox.innerHTML = "";
  ev.options.forEach(op => {
    const btn = document.createElement("button");
    btn.textContent = op.text;
    btn.onclick = () => { applyEffects(op.eff); nextHour(); };
    optBox.appendChild(btn);
  });
}

function applyEffects(eff) {
  for (let key in eff) {
    if (key === "npcLike") {
      const npc = npcs.find(n => n.name === eff.npcLike.name);
      npc.like += eff.npcLike.delta;
    }
    else if (key === "npcLoyal") {
      const npc = npcs.find(n => n.name === eff.npcLoyal.name);
      npc.loyal += eff.npcLoyal.delta;
    }
    else {
      state[key] += eff[key];
    }
  }
  updateStats();
}

function updateStats() {
  ["treasury", "health", "fengyi", "quanshu", "cailue", "wupo", "minxin", "junli"].forEach(id => {
    document.getElementById(id).textContent = state[id];
  });
}

function nextHour() {
  state.hour++;
  if (state.hour >= hours.length) { state.hour = 0; state.day++; }
  saveGame();
  render();
}

function saveGame() {
  localStorage.setItem("nvdiGame", JSON.stringify({ state, npcs }));
}

function loadGame() {
  const data = localStorage.getItem("nvdiGame");
  if (data) {
    const obj = JSON.parse(data);
    Object.assign(state, obj.state);
    obj.npcs.forEach((n, i) => Object.assign(npcs[i], n));
  }
}

loadGame();
updateStats();
render();
