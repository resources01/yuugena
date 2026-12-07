/* ==========================================================
   NÚT ĐỔI MÀU CHỦ ĐẠO – CHỈ DÙNG ĐỂ CHỌN MÀU
   Khi đã chốt màu: xóa file này + xóa thẻ <script src="js/theme-switcher.js">
   trong index.html, home.html và 3 trang công trình.
   Sau đó chép bộ màu đã chọn (bên dưới) vào :root trong css/style.css.
   ========================================================== */
(function(){
  var P=[
    {n:'Navy Blue',     a:'#3d6d99',d:'#2b5276',bg:'#f4f6f8',alt:'#e6ecf2',ink:'#16212c',dark:'#101a26'},
    {n:'Champagne Gold',a:'#b08d57',d:'#8c6d3f',bg:'#f7f3ec',alt:'#efe8dc',ink:'#231e1a',dark:'#1c1815'},
    {n:'Emerald Brass', a:'#b69a5e',d:'#8f7842',bg:'#f3f5f1',alt:'#e6ebe5',ink:'#1b2622',dark:'#14201c'},
    {n:'Terracotta',    a:'#b8643d',d:'#934a28',bg:'#f8f1ea',alt:'#f0e3d6',ink:'#2a1f1a',dark:'#211713'},
    {n:'Teal Mist',     a:'#4f7f86',d:'#386269',bg:'#f2f5f5',alt:'#e3eaeb',ink:'#1a2528',dark:'#142022'},
    {n:'Noir Bronze',   a:'#a8845a',d:'#86663f',bg:'#f4f2ef',alt:'#e8e4de',ink:'#171513',dark:'#0f0e0d'}
  ];
  function apply(p){
    var s=document.documentElement.style;
    s.setProperty('--accent',p.a);s.setProperty('--accent-dark',p.d);s.setProperty('--light-bg',p.bg);
    s.setProperty('--light-alt',p.alt);s.setProperty('--light-ink',p.ink);s.setProperty('--dark',p.dark);
    try{localStorage.setItem('yu-theme',p.n)}catch(e){}
    if(typeof mark==='function')mark(p.n);
  }
  var saved;try{saved=localStorage.getItem('yu-theme')}catch(e){}
  var cur=P.filter(function(p){return p.n===saved})[0];apply(cur||P[0]); /* mặc định: Navy Blue */

  var mark=function(){};
  var box=document.createElement('div');
  box.style.cssText='position:fixed;right:18px;bottom:18px;z-index:2000;font:500 12px/1 sans-serif;color:#fff';
  var btn=document.createElement('button');
  btn.innerHTML='<i class="fa-solid fa-palette"></i>';btn.title='Đổi màu';btn.setAttribute('aria-label','Đổi màu');
  btn.style.cssText='background:#222;color:#fff;border:1px solid rgba(255,255,255,.3);width:48px;height:48px;font-size:18px;border-radius:50%;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.35)';
  var list=document.createElement('div');
  list.style.cssText='display:none;background:#222;padding:10px;margin-bottom:10px;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.35);min-width:190px';
  P.forEach(function(p){
    var b=document.createElement('button');
    b.innerHTML='<span style="display:inline-block;width:16px;height:16px;border-radius:50%;background:'+p.a+';margin-right:10px;vertical-align:middle;border:2px solid '+p.dark+';outline:1px solid #888"></span>'+p.n;
    b.style.cssText='display:block;width:100%;text-align:left;background:none;border:0;color:#fff;padding:9px 8px;cursor:pointer;border-radius:6px';
    b.onmouseenter=function(){b.style.background='#3a3a3a'};b.onmouseleave=function(){b.style.background='none'};
    b.dataset.n=p.n;b.onclick=function(){apply(p)};list.appendChild(b);
  });
  mark=function(n){[].forEach.call(list.children,function(x){var on=x.dataset.n===n;x.style.fontWeight=on?'700':'500';x.firstChild.style.outline=on?'2px solid #fff':'1px solid #888'})};
  mark((cur||P[0]).n);
  btn.onclick=function(){list.style.display=list.style.display==='none'?'block':'none'};
  box.appendChild(list);box.appendChild(btn);document.body.appendChild(box);
})();
