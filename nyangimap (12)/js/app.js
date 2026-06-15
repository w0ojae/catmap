// ══ APP: 전역 상태 · 화면 전환 · 초기화 ══

let catMap;
let mapDone=false;
let markers={};

function sw(id){
  document.body.classList.toggle('home-active',id==='home');
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
  document.getElementById('sc-'+id).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b=>{
    if(b.getAttribute('onclick')===`sw('${id}')`) b.classList.add('active');
  });
  if(id==='home'){
    initHome();
    resetHome();
  }
  if(id==='map'){
    if(!mapDone){initCatMap();mapDone=true}
    else setTimeout(()=>catMap.invalidateSize(),80);
  }
  if(id==='bd') animBadges();
  if(id==='photo') initPhotoGallery();
  if(id==='profile') initProfile();
}

// ── INIT ────────────────────────────────────────────────
buildJournal();
sw('home');
