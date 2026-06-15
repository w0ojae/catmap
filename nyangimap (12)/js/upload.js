// ══ UPLOAD: 사진 업로드 화면 + 등록 모달 ══

// ── 이미지 파일 처리 (클릭 업로드 / 드래그 업로드 공통) ──
function handleImageFile(f){
  if(!f)return;
  if(!f.type.startsWith('image/')){
    toast('⚠️ 이미지 파일만 업로드할 수 있어요');
    return;
  }
  const r=new FileReader();
  r.onload=ev=>{
    const img=document.getElementById('prev-img');
    img.src=ev.target.result;img.style.display='block';
    document.getElementById('dz').classList.add('has');
  };
  r.readAsDataURL(f);
}

document.getElementById('fi-img').addEventListener('change',e=>{
  handleImageFile(e.target.files[0]);
});

// ── 드래그 앤 드롭 업로드 ──
(()=>{
  const dz=document.getElementById('dz');
  let dragDepth=0; // 자식 엘리먼트 간 dragenter/leave 중첩 카운트

  dz.addEventListener('dragenter',e=>{
    e.preventDefault();
    dragDepth++;
    dz.classList.add('drag');
  });
  dz.addEventListener('dragover',e=>{
    e.preventDefault(); // 기본 동작(파일을 새 탭으로 열기) 방지 — 필수
    e.dataTransfer.dropEffect='copy';
  });
  dz.addEventListener('dragleave',e=>{
    e.preventDefault();
    dragDepth=Math.max(0,dragDepth-1);
    if(dragDepth===0) dz.classList.remove('drag');
  });
  dz.addEventListener('drop',e=>{
    e.preventDefault();
    dragDepth=0;
    dz.classList.remove('drag');
    const f=e.dataTransfer.files&&e.dataTransfer.files[0];
    if(f) handleImageFile(f);
  });
})();

function selA(el){el.closest('.chips').querySelectorAll('.chip').forEach(c=>c.classList.remove('sela'));el.classList.toggle('sela')}
function selG(el){el.closest('.chips').querySelectorAll('.chip').forEach(c=>c.classList.remove('selg'));el.classList.toggle('selg')}

// 제보 폼에 저장될 실제 위치 정보 (위도/경도 + 주소)
let _uploadLoc=null;

function doLoc(){
  const btn=document.getElementById('locbtn');
  const txt=document.getElementById('loctxt');

  if(!('geolocation' in navigator)){
    btn.classList.remove('set','loading');btn.classList.add('err');
    txt.textContent='⚠️ 이 브라우저는 위치 기능을 지원하지 않아요';
    return;
  }

  btn.classList.remove('set','err');btn.classList.add('loading');
  txt.innerHTML='<span class="loc-spin"></span> 위치 확인 중...';

  navigator.geolocation.getCurrentPosition(
    async pos=>{
      const {latitude:lat,longitude:lng}=pos.coords;
      _uploadLoc={lat,lng};

      // OpenStreetMap Nominatim으로 좌표 → 주소 변환 (역지오코딩)
      try{
        const res=await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=ko`);
        const data=await res.json();
        const a=data.address||{};
        const region=a.city||a.county||a.province||'';
        const district=a.borough||a.city_district||a.suburb||a.town||a.village||'';
        const dong=a.neighbourhood||a.quarter||a.suburb||'';
        const label=[region,district,dong].filter((v,i,arr)=>v&&arr.indexOf(v)===i).join(' ')
          ||data.display_name||`${lat.toFixed(5)}, ${lng.toFixed(5)}`;

        btn.classList.remove('loading');btn.classList.add('set');
        txt.textContent=`✅ ${label} (GPS)`;
      }catch(e){
        // 역지오코딩 실패 시 좌표만 표시
        btn.classList.remove('loading');btn.classList.add('set');
        txt.textContent=`✅ 위도 ${lat.toFixed(5)}, 경도 ${lng.toFixed(5)} (GPS)`;
      }
    },
    err=>{
      btn.classList.remove('set','loading');btn.classList.add('err');
      _uploadLoc=null;
      const msgs={
        1:'⚠️ 위치 접근이 거부됐어요. 브라우저 설정에서 허용해주세요',
        2:'⚠️ 위치를 확인할 수 없어요',
        3:'⚠️ 위치 확인이 너무 오래 걸려요. 다시 시도해주세요',
      };
      txt.textContent=msgs[err.code]||'⚠️ 위치를 가져오지 못했어요';
    },
    {enableHighAccuracy:true,timeout:10000,maximumAge:60000}
  );
}

(()=>{
  const n=new Date();
  const cd=document.getElementById('cdate');
  const ct=document.getElementById('ctime');
  if(cd)cd.value=n.toISOString().slice(0,10);
  if(ct)ct.value=`${String(n.getHours()).padStart(2,'0')}:${String(n.getMinutes()).padStart(2,'0')}`;
})();

function doSubmit(){
  document.getElementById('modal').classList.add('open');
  setTimeout(()=>document.getElementById('mfill').style.width='92%',400);
}


function closeMod(e){
  if(e&&e.target!==document.getElementById('modal'))return;
  document.getElementById('modal').classList.remove('open');
  document.getElementById('mfill').style.width='0';
}
function doReg(type){
  document.getElementById('modal').classList.remove('open');
  document.getElementById('mfill').style.width='0';

  const prevImg=document.getElementById('prev-img');
  if(prevImg.src&&prevImg.src.startsWith('data:')){
    const nick=document.querySelector('.user-pill').textContent.trim().replace(/^./,'').trim()||'고양이탐정';
    const time=new Date().toLocaleTimeString('ko-KR',{hour:'numeric',minute:'2-digit',hour12:true});
    const key=`nyangi_${new Date().toISOString().slice(0,10)}`;
    const tmpImg=new Image();
    tmpImg.onload=()=>{
      let w=tmpImg.width,h=tmpImg.height;
      if(w>900){h=Math.round(h*900/w);w=900;}
      const cvs=document.createElement('canvas');cvs.width=w;cvs.height=h;
      cvs.getContext('2d').drawImage(tmpImg,0,0,w,h);
      const compressed=cvs.toDataURL('image/jpeg',0.78);
      try{
        const arr=JSON.parse(localStorage.getItem(key)||'[]');
        arr.unshift({id:Date.now().toString(),nick,time,photos:[compressed]});
        localStorage.setItem(key,JSON.stringify(arr));
      }catch(e){console.warn('사진 저장 실패:',e);}
      resetUploadForm();
      sw('photo');
    };
    tmpImg.src=prevImg.src;
    toast(type==='same'?'✅ 등록 완료! 사진 광장에서 확인하세요 🖼️':'🆕 새 고양이 등록 완료! 사진 광장에서 확인하세요 🖼️');
  }else{
    resetUploadForm();
    sw('photo');
    toast(type==='same'?'✅ 기록됐어요!':'🆕 새 고양이로 등록 완료!');
  }
}

function resetUploadForm(){
  // 드롭존 & 미리보기 초기화
  const dz=document.getElementById('dz');
  const prevImg=document.getElementById('prev-img');
  dz.classList.remove('has');
  prevImg.src='';
  prevImg.style.display='none';

  // 파일 인풋 초기화
  const fi=document.getElementById('fi-img');
  fi.value='';
  if(fi.value){fi.type='text';fi.type='file';}

  // 위치 버튼 초기화
  document.getElementById('locbtn').classList.remove('set','loading','err');
  document.getElementById('loctxt').textContent='GPS로 현재 위치 가져오기';
  _uploadLoc=null;

  // 날짜·시간 현재 시각으로
  const n=new Date();
  document.getElementById('cdate').value=n.toISOString().slice(0,10);
  document.getElementById('ctime').value=
    String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0');

  // 칩 선택 해제
  document.querySelectorAll('#sc-up .chip.sela,#sc-up .chip.selg').forEach(c=>{
    c.classList.remove('sela','selg');
  });

  // 목걸이 토글 OFF
  document.getElementById('colTog').classList.remove('on');

  // 꼬리 select 초기화
  const sel=document.querySelector('#sc-up .f-sel');
  if(sel)sel.selectedIndex=0;

  // 특이사항 textarea 초기화
  const ta=document.querySelector('#sc-up .f-ta');
  if(ta)ta.value='';
}
function toast(msg){
  const t=document.createElement('div');
  t.className='toast';t.textContent=msg;
  document.body.appendChild(t);
  setTimeout(()=>t.remove(),2700);
}

