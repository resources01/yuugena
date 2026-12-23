/* YUUGENA – main.js */
(function(){
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};

  /* ===== Light / Dark ===== */
  var root=document.documentElement,mt=$('#modeToggle');
  if(mt)mt.addEventListener('click',function(){
    var d=root.getAttribute('data-mode')==='dark';
    if(d){root.removeAttribute('data-mode');root.setAttribute('data-bs-theme','light')}
    else{root.setAttribute('data-mode','dark');root.setAttribute('data-bs-theme','dark')}
    try{localStorage.setItem('yu-mode',d?'light':'dark')}catch(e){}
  });

  /* ===== Slider tự chuyển mỗi 3 giây (splash & hero) ===== */
  $$('[data-slider]').forEach(function(box){
    var slides=$$('.slide',box),caps=$$('.cap-item',box),dots=$$('.dots button',box),i=0,t;
    function go(n){
      var old=slides[i];
      /* ảnh cũ giữ chuyển động zoom trong lúc mờ đi (class leaving) => không bị giật về kích thước ban đầu */
      old.classList.add('leaving');setTimeout(function(){old.classList.remove('leaving')},1500);
      old.classList.remove('active');if(caps[i])caps[i].classList.remove('active');if(dots[i])dots[i].classList.remove('active');
      i=(n+slides.length)%slides.length;
      slides[i].classList.remove('leaving');
      slides[i].classList.add('active');if(caps[i])caps[i].classList.add('active');if(dots[i])dots[i].classList.add('active');
    }
    function start(){t=setInterval(function(){go(i+1)},3000)}
    dots.forEach(function(d,k){d.addEventListener('click',function(){clearInterval(t);go(k);start()})});
    start();
  });

  /* ===== Navbar ===== */
  var nav=$('.yu-nav');
  if(nav&&!nav.classList.contains('solid')){
    var f=function(){nav.classList.toggle('scrolled',window.scrollY>60)};f();window.addEventListener('scroll',f);
  }

  /* ===== Dải ảnh kéo ngang (Option D & Film) ===== */
  $$('[data-drag]').forEach(function(el){
    var down=false,sx=0,sl=0,moved=false;
    el.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;down=true;moved=false;sx=e.clientX;sl=el.scrollLeft});
    window.addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-sx;if(Math.abs(dx)>5){moved=true;el.classList.add('drag')}el.scrollLeft=sl-dx});
    window.addEventListener('pointerup',function(){down=false;el.classList.remove('drag')});
    el.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopPropagation();moved=false}},true);
    var sec=el.closest('section');
    $$('[data-dir]',sec).forEach(function(b){b.addEventListener('click',function(){el.scrollBy({left:b.dataset.dir*el.clientWidth*.7,behavior:'smooth'})})});
  });

  /* ===== Option E: danh mục + ảnh xem trước ===== */
  $$('.optE').forEach(function(sec){
    var li=$$('.idx li',sec),im=$$('.idx-prev img',sec);
    li.forEach(function(l,k){l.addEventListener('mouseenter',function(){
      li.forEach(function(x,j){x.classList.toggle('active',j===k);im[j].classList.toggle('active',j===k)})})});
  });

  /* ===== Thư viện ảnh trang chi tiết ===== */
  /* Danh sách ảnh lấy từ HTML: các thẻ có data-i (a[href] hoặc button[data-src]) */
  var map={};
  $$('[data-i]').forEach(function(el){map[el.dataset.i]=el.dataset.src||el.getAttribute('href')});
  var G=Object.keys(map).sort(function(a,b){return a-b}).map(function(k){return map[k]});
  function bar(el){var b=el.querySelector('i');if(b){b.style.animation='none';void b.offsetWidth;b.style.animation=''}}
  function label(btn,on){
    var ic=btn.querySelector('i'),sp=btn.querySelector('span');
    ic.className=on?'fa-solid fa-pause':'fa-solid fa-play';sp.textContent=on?btn.dataset.pause:btn.dataset.play;
  }

  /* Lightbox + Play (markup nằm trong HTML: #lightbox) */
  var lb=$('#lightbox'),k=0,timer=null,playing=false;
  if(lb&&G.length){
    var lim=$('img',lb),lc=$('.c',lb),lpl=$('.pl',lb);
    /* Chuyển ảnh nhẹ: 2 lớp ảnh chồng nhau, ảnh mới tải xong mới mờ dần vào (crossfade + zoom rất nhẹ) */
    var lim2=lim.cloneNode(false);lim.parentNode.insertBefore(lim2,lim.nextSibling);
    var layers=[lim,lim2],front=0,token=0;
    var swap=function(src){
      var t=++token,nx=layers[1-front],cu=layers[front],fired=false;
      var done=function(){
        if(fired||t!==token)return;fired=true;
        /* ảnh mới bắt đầu zoom + mờ vào NGAY, ảnh cũ vẫn tiếp tục zoom trong lúc mờ đi => chuyển động liền mạch, không khựng */
        nx.classList.remove('z');void nx.offsetWidth;nx.classList.add('z','on');
        cu.classList.remove('on');front=1-front;
        setTimeout(function(){if(!cu.classList.contains('on'))cu.classList.remove('z')},1400);
      };
      nx.onload=done;nx.onerror=done;nx.removeAttribute('src');nx.src=src;
    };
    var show=function(n){k=(n+G.length)%G.length;swap(G[k]);lc.textContent=(k+1)+' / '+G.length;(new Image()).src=G[(k+1)%G.length];if(playing)bar($('.lb-bar',lb))};
    var setPlay=function(on){
      playing=on;clearInterval(timer);lb.classList.toggle('playing',on);label(lpl,on);
      if(on){bar($('.lb-bar',lb));timer=setInterval(function(){show(k+1)},3000)}
    };
    var open=function(n,auto){show(n);lb.classList.add('open');setPlay(!!auto)};
    var close=function(){lb.classList.remove('open');setPlay(false)};
    $('.x',lb).onclick=close;
    $('.p',lb).onclick=function(){show(k-1);if(playing)setPlay(true)};
    $('.n',lb).onclick=function(){show(k+1);if(playing)setPlay(true)};
    lpl.onclick=function(){setPlay(!playing)};
    lb.addEventListener('click',function(e){if(e.target===lb)close()});
    document.addEventListener('keydown',function(e){
      if(!lb.classList.contains('open'))return;
      if(e.key==='Escape')close();
      if(e.key==='ArrowLeft'){show(k-1);if(playing)setPlay(true)}
      if(e.key==='ArrowRight'){show(k+1);if(playing)setPlay(true)}
      if(e.key===' '){e.preventDefault();setPlay(!playing)}
    });
    document.addEventListener('click',function(e){
      var a=e.target.closest('a[data-i]');if(a){e.preventDefault();open(+a.dataset.i);return}
      if(e.target.closest('[data-play-all]'))open(0,true);
    });
    window.YU_open=open;
  }

  /* Option 2: slider + thumbnails + Play */
  $$('[data-gs]').forEach(function(box){
    var main=$('.gs-main',box),bg=$('.gs-bg',box),th=$$('.gs-thumbs button',box),cnt=$('.gs-count',box),pb=$('.gs-play',box),stage=$('.gs-stage',box),i=0,t=null,on=false;
    function go(n){
      i=(n+G.length)%G.length;main.style.opacity=0;
      setTimeout(function(){main.src=G[i];bg.style.backgroundImage='url('+G[i]+')';main.style.opacity=1},150);
      th.forEach(function(b,j){b.classList.toggle('active',j===i)});
      th[i].scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});
      cnt.textContent=(i+1)+' / '+G.length;if(on)bar($('.gs-bar',box));
    }
    function play(v){
      on=v;clearInterval(t);stage.classList.toggle('playing',v);
      label(pb,v);
      if(v){bar($('.gs-bar',box));t=setInterval(function(){go(i+1)},3000)}
    }
    $('.prev',box).onclick=function(){go(i-1);if(on)play(true)};
    $('.next',box).onclick=function(){go(i+1);if(on)play(true)};
    th.forEach(function(b,j){b.onclick=function(){go(j);if(on)play(true)}});
    pb.onclick=function(){play(!on)};
    $('.gs-full',box).onclick=function(){if(window.YU_open)window.YU_open(i)};
    main.onclick=function(){if(window.YU_open)window.YU_open(i)};
    go(0);
  });

  /* Option 5: Coverflow 3D */
  $$('[data-cf]').forEach(function(box){
    var cards=$$('.cf-card',box),n=cards.length,cur=0,t=null,on=false,pb=$('.btn-play',box);
    function layout(){cards.forEach(function(c,i){
      var d=i-cur;if(d>n/2)d-=n;if(d<-n/2)d+=n;var ad=Math.abs(d);
      c.style.setProperty('--d',d);c.style.setProperty('--ad',ad);c.style.zIndex=100-ad;
      c.style.opacity=ad>3?0:1;c.style.pointerEvents=ad>3?'none':'';c.dataset.d=d;
    })}
    function go(i){cur=(i+n)%n;layout()}
    function play(v){on=v;clearInterval(t);label(pb,v);if(v)t=setInterval(function(){go(cur+1)},3000)}
    cards.forEach(function(c,i){c.addEventListener('click',function(e){
      if(+c.dataset.d!==0){e.preventDefault();e.stopPropagation();go(i);if(on)play(true)}
    })});
    $('.cf-prev',box).onclick=function(){go(cur-1);if(on)play(true)};
    $('.cf-next',box).onclick=function(){go(cur+1);if(on)play(true)};
    pb.onclick=function(){play(!on)};
    go(0);
  });
})();
