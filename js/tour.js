/* =========================================================
   YUUGENA – Đi dạo 3D trong công trình
   Mỗi lần cuộn chuột = camera tiến thêm vào bên trong công trình.
   Nội dung (ảnh, chữ, thứ tự không gian, tầng) nằm trong HTML; file này chỉ xử lý chuyển động.
   ========================================================= */
(function(){
  var tour=document.getElementById('tour');if(!tour)return;
  var track=tour.querySelector('.tour-track'),stage=tour.querySelector('.tour-stage'),cam=stage.querySelector('.tour-cam'),
      rig=stage.querySelector('.tour-rig'),world=stage.querySelector('.tour-world'),nav=document.querySelector('.yu-nav');
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rise=tour.dataset.rise!=='0';
  var clamp=function(v,a,b){return v<a?a:v>b?b:v},ease=function(t){return t*t*(3-2*t)};

  var items=[].slice.call(world.querySelectorAll('.tf')).map(function(el){
    var im=el.querySelector('img');
    return {el:el,type:el.dataset.type,pos:el.dataset.pos||'c',y:el.dataset.y||'m',r:parseFloat(el.dataset.r||'1.5'),
      level:parseFloat(el.dataset.level||'0'),scene:parseInt(el.dataset.scene||'0',10),img:im,
      thumb:im?im.getAttribute('src'):null,full:im?im.getAttribute('data-full'):null,isFull:false,busy:false,
      f:0,z:0,A:0,op:-1,vis:false,click:true};
  });
  var gates=items.filter(function(i){return i.type==='gate'});
  var W,H,P,FH,Zend,SPS=0.62,trackTop=0,trackH=0,kf=[];

  /* ---------- Bố trí không gian 3D ---------- */
  function layout(){
    W=stage.clientWidth;H=stage.clientHeight;
    var portrait=W<H*0.9;
    P=Math.max(640,Math.min(1100,H));
    cam.style.perspective=P+'px';
    FH=rise?H*1.35:0;
    var f=0,prev=null;
    items.forEach(function(it){
      var A=it.type==='gate'?420:it.type==='lead'?300:540;
      if(prev){
        var g;
        if(it.type==='gate')g=560;
        else if(prev.type==='gate')g=720;
        else if(prev.type==='lead')g=it.type==='lead'?680:460;
        else g=it.type==='lead'?560:390;
        if(rise&&Math.abs(it.level-prev.level)>0.01)g+=700;
        f+=g;
      }
      it.A=A;it.f=f;it.z=f+A;
      var k=(P+A)/P,w,h,x=0,yy=0,rot=0;
      if(it.type==='gate'){
        w=W*.92*k;h=H*.5*k;
        it.el.style.fontSize=Math.min(W*(portrait?.13:.075),H*.13)*k+'px';
      }else{
        var sw,sh;
        if(it.type==='lead'){sw=portrait?.94*W:.9*W;sh=portrait?.46*H:.78*H}
        else{sw=portrait?.6*W:.3*W;sh=portrait?.32*H:.54*H}
        w=Math.min(sw*k,sh*k*it.r);h=w/it.r;
        if(it.type==='side'){
          var s=it.pos==='l'?-1:1;
          if(portrait){x=s*.17*W*k;yy=(s<0?-.2:.2)*H*k}
          else{x=s*.31*W*k;yy=(it.y==='u'?-.14:it.y==='d'?.14:0)*H*k}
          rot=-s*(portrait?9:15);
        }
      }
      var s2=it.el.style;
      s2.width=w+'px';s2.height=h+'px';s2.marginLeft=(-w/2)+'px';s2.marginTop=(-h/2)+'px';
      s2.transform='translate3d('+x+'px,'+(yy-it.level*FH)+'px,'+(-it.z)+'px) rotateY('+rot+'deg)';
      prev=it;
    });
    Zend=f+380;
    trackH=Zend*SPS+H;track.style.height=trackH+'px';
    trackTop=track.getBoundingClientRect().top+window.scrollY;
    kf=items.map(function(i){return {z:i.f,l:i.level}});
  }
  function levelAt(z){
    var n=kf.length;if(z<=kf[0].z)return kf[0].l;if(z>=kf[n-1].z)return kf[n-1].l;
    var lo=0,hi=n-1;while(hi-lo>1){var m=(lo+hi)>>1;if(kf[m].z<=z)lo=m;else hi=m}
    var a=kf[lo],b=kf[hi];if(a.l===b.l)return a.l;
    return a.l+(b.l-a.l)*ease((z-a.z)/(b.z-a.z));
  }
  function zToScroll(z){return trackTop+(z/Zend)*(trackH-H)}

  /* ---------- Tải ảnh lớn khi lại gần, trả về ảnh nhỏ khi đã đi qua (tiết kiệm RAM) ---------- */
  function wantFull(it,on){
    if(!it.img)return;
    if(on&&!it.isFull&&!it.busy){
      it.busy=true;var t=new Image();
      t.onload=function(){it.busy=false;it.isFull=true;it.img.src=it.full};
      t.onerror=function(){it.busy=false};t.src=it.full;
    }else if(!on&&it.isFull){it.isFull=false;it.img.src=it.thumb}
  }

  /* ---------- UI ---------- */
  var chap=stage.querySelector('.t-chap'),tFloor=chap.querySelector('.t-floor'),tName=chap.querySelector('.t-name'),tCount=chap.querySelector('.t-count'),
      prog=stage.querySelector('.t-prog i'),hint=stage.querySelector('.t-hint'),mark=stage.querySelector('.t-mark'),
      floorsUl=stage.querySelector('.t-floors'),floorLis=[].slice.call(floorsUl.querySelectorAll('li')),
      menu=stage.querySelector('.t-menu'),menuBtns=[].slice.call(menu.querySelectorAll('button')),curScene=-1;
  function setScene(k){
    if(k===curScene)return;curScene=k;
    var g=gates[k];chap.classList.add('swap');
    setTimeout(function(){
      tFloor.textContent=g.el.querySelector('.g-floor').textContent;
      tName.textContent=g.el.querySelector('h2').textContent;
      tCount.textContent=String(k+1).padStart(2,'0')+' / '+String(gates.length).padStart(2,'0');
      chap.classList.remove('swap');
    },220);
    menuBtns.forEach(function(b,j){b.classList.toggle('on',j===k)});
  }
  var fmin=Infinity,fmax=-Infinity;
  floorLis.forEach(function(li){var l=parseFloat(li.dataset.level);fmin=Math.min(fmin,l);fmax=Math.max(fmax,l)});
  function setFloor(l){
    var span=Math.max(.001,fmax-fmin),t=clamp((l-fmin)/span,0,1);
    var top=floorsUl.clientHeight-6-t*(floorsUl.clientHeight-12);
    mark.style.top=top+'px';
    var near=Math.round(l);
    floorLis.forEach(function(li){li.classList.toggle('on',parseFloat(li.dataset.level)===near)});
  }
  function goScene(k){k=clamp(k,0,gates.length-1);window.scrollTo({top:zToScroll(Math.max(0,gates[k].f-60)),behavior:'smooth'})}
  stage.querySelector('[data-act=prev]').onclick=function(){goScene(Math.max(0,curScene-1))};
  stage.querySelector('[data-act=next]').onclick=function(){goScene(curScene+1)};
  stage.querySelector('[data-act=menu]').onclick=function(e){e.stopPropagation();menu.classList.toggle('open')};
  menuBtns.forEach(function(b){b.onclick=function(){menu.classList.remove('open');goScene(parseInt(b.dataset.go,10))}});
  floorLis.forEach(function(li){li.onclick=function(){goScene(parseInt(li.dataset.go,10))}});
  document.addEventListener('click',function(e){if(!e.target.closest('.t-menu'))menu.classList.remove('open')});
  var intro=document.querySelector('.t-go');
  if(intro)intro.addEventListener('click',function(e){e.preventDefault();window.scrollTo({top:trackTop,behavior:'smooth'})});

  /* Tự động tham quan */
  var autoBtn=stage.querySelector('[data-act=auto]'),auto=false,AUTO_SPEED=190;
  function setAuto(on){
    auto=on;var ic=autoBtn.querySelector('i'),sp=autoBtn.querySelector('span');
    ic.className=on?'fa-solid fa-pause':'fa-solid fa-play';sp.textContent=on?autoBtn.dataset.pause:autoBtn.dataset.play;
  }
  autoBtn.onclick=function(){
    if(!auto){var y=window.scrollY;if(y<trackTop-H*.5||y>trackTop+trackH-H*1.2)window.scrollTo({top:trackTop,behavior:'instant'})}
    setAuto(!auto);
  };
  ['wheel','touchstart','keydown'].forEach(function(ev){window.addEventListener(ev,function(){if(auto)setAuto(false)},{passive:true})});

  /* Chuột: camera nghiêng nhẹ theo con trỏ */
  var mx=0,my=0,cmx=0,cmy=0,touch=('ontouchstart' in window);
  if(!touch&&!reduce)window.addEventListener('mousemove',function(e){mx=e.clientX/window.innerWidth-.5;my=e.clientY/window.innerHeight-.5});

  /* ---------- Vòng lặp chính ---------- */
  var cur=0,first=true,last=performance.now(),pitch=0;
  function frame(now){
    var dt=Math.min(.05,(now-last)/1000);last=now;
    if(auto){
      var y0=window.scrollY,y1=y0+AUTO_SPEED*dt;
      if(y1>=trackTop+trackH-H){y1=trackTop+trackH-H;setAuto(false)}
      window.scrollTo({top:y1,behavior:'instant'});
    }
    var p=clamp((window.scrollY-trackTop)/Math.max(1,trackH-H),0,1),tgt=p*Zend;
    if(first){cur=tgt;first=false}
    cur+=(tgt-cur)*(reduce?1:1-Math.exp(-dt*6.5));
    if(Math.abs(tgt-cur)<.05)cur=tgt;

    var lvl=levelAt(cur),camY=-lvl*FH,dYdz=-(levelAt(cur+80)-levelAt(cur-80))*FH/160;
    pitch+=(clamp(-dYdz*6,-7,7)-pitch)*Math.min(1,dt*3);
    cmx+=(mx-cmx)*Math.min(1,dt*3);cmy+=(my-cmy)*Math.min(1,dt*3);
    var sway=reduce?0:Math.sin(cur/650)*14;
    world.style.transform='translate3d('+(-(cmx*70+sway))+'px,'+(-(camY+cmy*34))+'px,'+cur+'px)';
    rig.style.transform='rotateX('+(pitch-cmy*1.4)+'deg) rotateY('+(cmx*2.2+(reduce?0:Math.sin(cur/900)*.5))+'deg)';

    for(var i=0;i<items.length;i++){
      var it=items[i],d=it.z-cur,o=0;
      if(d>40&&d<3800){
        var a=it.type==='side'?40:60,b=it.type==='gate'?300:it.type==='side'?200:240;
        o=clamp((d-a)/(b-a),0,1)*(1-clamp((d-2100)/1600,0,1));
      }
      if(it.img)wantFull(it,d>-250&&d<3300);
      if(Math.abs(o-it.op)>.004){
        it.op=o;it.el.style.opacity=o<.004?0:o.toFixed(3);
        var v=o>.01;if(v!==it.vis){it.vis=v;it.el.style.visibility=v?'visible':'hidden'}
      }
      if(it.type!=='gate'){var c=o>.55&&d>140;if(c!==it.click){it.click=c;it.el.style.pointerEvents=c?'auto':'none'}}
    }
    var s=0;for(var j=0;j<gates.length;j++){if(gates[j].f-220<=cur)s=j}
    setScene(s);setFloor(lvl);
    prog.style.width=(p*100).toFixed(2)+'%';
    hint.classList.toggle('off',p>.015);
    if(nav){
      var r=track.getBoundingClientRect(),inT=r.top<=40&&r.bottom>H*.5;
      nav.classList.toggle('tour-mode',inT);
    }
    requestAnimationFrame(frame);
  }
  layout();
  var rt;window.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(layout,150)});
  window.addEventListener('load',layout);
  requestAnimationFrame(function(n){last=n;frame(n)});
})();
