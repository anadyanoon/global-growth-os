/* ===== G — creative OS PWA — smart rooms + banner generator (client-side) ===== */
(function () {
  'use strict';
  var os = document.getElementById('os');
  var STORE = 'goo.v2';
  function $(id){ return document.getElementById(id); }
  function load(){ try{ return JSON.parse(localStorage.getItem(STORE))||{}; }catch(e){ return {}; } }
  function save(s){ try{ localStorage.setItem(STORE, JSON.stringify(s)); }catch(e){} }
  var state = load(); state.data = state.data || {};
  function persist(){ save(state); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function dget(r,d){ return state.data[r]!==undefined?state.data[r]:d; }
  function dset(r,v){ state.data[r]=v; persist(); }

  /* ---------- theme ---------- */
  function setFont(f,silent){ os.style.setProperty('--display',"'"+f+"'"); var s=$('fontsel'); if(s) s.value=f; if(!silent){ state.font=f; persist(); } }
  function setAccent(c,silent){ os.style.setProperty('--accent',c); var d=document.querySelectorAll('.dot'); for(var i=0;i<d.length;i++) d[i].classList.toggle('on', d[i].dataset.c===c); if(!silent){ state.accent=c; persist(); } }
  if(state.font) setFont(state.font,true);
  if(state.accent) setAccent(state.accent,true);
  if(state.text){ Object.keys(state.text).forEach(function(k){ var el=document.querySelector('[data-key="'+k+'"]'); if(el) el.innerHTML=state.text[k]; }); }
  $('fontsel').addEventListener('change', function(){ setFont(this.value); });
  $('dots').addEventListener('click', function(e){ var d=e.target.closest('.dot'); if(d) setAccent(d.dataset.c); });

  /* ---------- edit mode ---------- */
  var editing=false, editBtn=$('editBtn');
  editBtn.addEventListener('click', function(){
    editing=!editing; os.classList.toggle('editing',editing);
    var eds=document.querySelectorAll('[data-edit]'); for(var i=0;i<eds.length;i++) eds[i].contentEditable=editing;
    editBtn.classList.toggle('on',editing); $('editTxt').textContent=editing?'Done':'Edit';
    if(editing){ var h=os.querySelector('.hero h1'); if(h) h.focus(); }
    else{ state.text=state.text||{}; var k=document.querySelectorAll('[data-key]'); for(var j=0;j<k.length;j++) state.text[k[j].dataset.key]=k[j].innerHTML; persist(); toast('Saved on this device'); }
  });

  var toastEl=$('toast'), toastT;
  function toast(m){ toastEl.textContent=m; toastEl.hidden=false; clearTimeout(toastT); toastT=setTimeout(function(){toastEl.hidden=true;},1800); }

  /* ====================================================
     SMARTER GENERATOR — actually reacts to the input
     ==================================================== */
  var STOP={the:1,a:1,an:1,of:1,for:1,with:1,and:1,to:1,in:1,on:1,my:1,your:1,under:1,cheap:1,affordable:1,new:1,cute:1,viral:1};
  function keywords(s){
    var words=(s||'').toLowerCase().replace(/[^a-z0-9\s$]/g,' ').split(/\s+/).filter(function(w){return w && !STOP[w] && w.length>1 && !/^\$?\d+$/.test(w);});
    return words.length?words:['drop'];
  }
  function noun(s){ var k=keywords(s); return k.slice(-2).join(' '); }
  function tc(s){ return String(s).replace(/\b\w/g,function(c){return c.toUpperCase();}); }
  function price(s){ var m=(s||'').match(/\$?\s?(\d+(?:\.\d+)?)/); return m?('$'+m[1]):''; }
  function pick(a,seed){ return a[Math.abs(hash(seed||Math.random()+''))%a.length]; }
  function hash(s){ var h=0; s=String(s); for(var i=0;i<s.length;i++){h=(h<<5)-h+s.charCodeAt(i);h|=0;} return h; }

  var V={
    nameWrap:['{k} Club','{k} Era','Little {k}','{k}, but make it iconic','The {k} Edit','Daily {k}','{k} Society','Hello {k}'],
    hooks:[
      'the {k} your FYP won\u2019t shut up about','{k} that hits different for {p}','cart it before it\u2019s gone','{p} for a {k} this good','this {k} is a personality trait now',
      'main-character {k} energy','your sign to finally get the {k}','{k} > rent (kidding) (mostly)','the glow-up nobody saw coming','tiny haul, huge serotonin','{k} so good it feels illegal at {p}'
    ],
    capStart:['POV: you finally found the {k}','no bc this {k} though','running not walking to grab this {k}','obsessed is an understatement for this {k}','tell me why i need every color of this {k}'],
    capEnd:['\u2014 link in bio \u2728','\u2014 restock alert is ON rn','\u2014 go go go before it sells out','\u2014 tag who\u2019s buying this w you','\u2014 {p}, steal of the year fr'],
    palettes:[['#FF5630','#FFC83D','#FFD9C0','#E58CA6'],['#2D6BFF','#9BE015','#FFF3D6','#FF8AC2'],['#9B6BFF','#2FD7C2','#FFE08A','#FF6FA5'],['#FF6B2C','#FF4D9D','#FFD23F','#7CD6A0'],['#E8825E','#F3B33D','#EAD9C0','#6E8B5B']],
    palNames:['Sunset Groove','Pop Punch','Cosmic Candy','Hot Citrus','Desert Disco'],
    type:['chunky rounded display + wavy sticker captions','retro groovy serif + clean grotesk body','bold condensed caps over glossy product shots','soft bubbly headline + hand-drawn doodles'],
    shot:['product floating in a wavy gradient arch, sparkles around it','flat-lay on warped checkerboard with retro sun behind','hand holding it mid-air, 70s cloud shapes drifting','macro close-up, glossy droplets, groovy color blocks'],
    lessons:['Hooks that stop the scroll','Pricing a drop so it feels like a steal','Shooting product on a $0 budget','Captions people screenshot','Building hype before a launch','Color combos that pop on feed']
  };
  function fill(t,k,p){ return t.replace(/\{k\}/g,k).replace(/\{p\}/g,p||'you'); }
  function concept(input){
    var k=noun(input), kT=tc(k), p=price(input), seed=input+'|';
    var name=fill(pick(V.nameWrap,seed+1),kT,p);
    var heads=[]; for(var i=0;i<3;i++){ heads.push(fill(pick(V.hooks,seed+'h'+i+Math.random()),k,p||'cheap')); }
    heads=heads.map(function(h){return h.charAt(0).toUpperCase()+h.slice(1);});
    var cap=fill(pick(V.capStart,seed+'c'),k,p)+' '+fill(pick(V.capEnd,seed+'e'+Math.random()),k,p);
    var pi=Math.abs(hash(seed+'p'))%V.palettes.length;
    return {kw:kT,price:p,name:name,heads:heads,cap:cap,palette:V.palettes[pi],palName:V.palNames[pi],type:pick(V.type,seed+'t'),shot:pick(V.shot,seed+'s')};
  }

  /* ---------- home AI bar ---------- */
  function homeResult(input){
    var r=concept(input), box=$('aiResult'), h='';
    h+='<h4>Drop name</h4><div class="drop-name">'+esc(r.name)+'</div>';
    h+='<h4>Headlines</h4><ul>';
    r.heads.forEach(function(x){ h+='<li><span>'+esc(x)+'</span><button class="cp" data-copy="'+esc(x)+'"><i class="ti ti-copy"></i></button></li>'; });
    h+='</ul>';
    h+='<h4>Caption</h4><div class="cap">'+esc(r.cap)+' <button class="cp" data-copy="'+esc(r.cap)+'" style="margin-left:6px"><i class="ti ti-copy"></i></button></div>';
    h+='<h4>Make the creative</h4><button class="rm-cta" id="home-banner"><i class="ti ti-photo-star"></i> Open Banner Studio with this</button>';
    box.innerHTML=h; box.hidden=false;
    $('home-banner').addEventListener('click',function(){ openRoom('Banner Studio', input); });
    box.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  var aiIn=$('aiIn');
  $('aiSend').addEventListener('click', function(){ homeResult(aiIn.value.trim()||'a cheap viral gen-z product'); });
  aiIn.addEventListener('keydown', function(e){ if(e.key==='Enter') homeResult(aiIn.value.trim()||'a cheap viral gen-z product'); });
  var chips=document.querySelectorAll('.ai-chip');
  for(var ci=0;ci<chips.length;ci++){ (function(c){ c.addEventListener('click',function(){ aiIn.value=c.textContent; homeResult(c.textContent); }); })(chips[ci]); }
  $('aiResult').addEventListener('click', function(e){ var b=e.target.closest('[data-copy]'); if(!b) return; if(navigator.clipboard) navigator.clipboard.writeText(b.getAttribute('data-copy')); toast('Copied'); });

  /* ====================================================
     BANNER STUDIO — renders real SVG creatives from a SKU
     ==================================================== */
  function bannerSVG(opt){
    // opt: {w,h,pal,name,head,price,style}
    var w=opt.w,h=opt.h,pal=opt.pal,id='g'+Math.floor(Math.random()*1e6);
    var c0=pal[0],c1=pal[1],c2=pal[2],c3=pal[3]||pal[1];
    var disp=getComputedStyle(os).getPropertyValue('--display').replace(/['"]/g,'').trim()||'Fredoka';
    function spark(x,y,s){ return '<path d="M'+x+' '+(y-s)+' C'+x+' '+(y-s*0.3)+' '+(x+s*0.3)+' '+y+' '+(x+s)+' '+y+' C'+(x+s*0.3)+' '+y+' '+x+' '+(y+s*0.3)+' '+x+' '+(y+s)+' C'+x+' '+(y+s*0.3)+' '+(x-s*0.3)+' '+y+' '+(x-s)+' '+y+' C'+(x-s*0.3)+' '+y+' '+x+' '+(y-s*0.3)+' '+x+' '+(y-s)+' Z" fill="#fff" opacity="0.95"/>'; }
    var s='';
    s+='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" font-family="'+disp+', sans-serif">';
    s+='<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c0+'"/><stop offset="0.55" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient>';
    s+='<clipPath id="cp'+id+'"><rect width="'+w+'" height="'+h+'" rx="22"/></clipPath></defs>';
    s+='<g clip-path="url(#cp'+id+')">';
    s+='<rect width="'+w+'" height="'+h+'" fill="url(#'+id+')"/>';
    // groovy wave band
    s+='<path d="M0 '+(h*0.62)+' C '+(w*0.25)+' '+(h*0.5)+' '+(w*0.45)+' '+(h*0.78)+' '+(w*0.7)+' '+(h*0.66)+' S '+w+' '+(h*0.6)+' '+w+' '+(h*0.64)+' L '+w+' '+h+' L 0 '+h+' Z" fill="'+c2+'" opacity="0.55"/>';
    // retro sun
    s+='<circle cx="'+(w*0.5)+'" cy="'+(h*0.42)+'" r="'+(h*0.2)+'" fill="'+c3+'" opacity="0.9"/>';
    s+='<circle cx="'+(w*0.5)+'" cy="'+(h*0.42)+'" r="'+(h*0.2)+'" fill="none" stroke="#1A1530" stroke-width="3" opacity="0.4"/>';
    // sparkles
    s+=spark(w*0.16,h*0.22,h*0.04)+spark(w*0.83,h*0.3,h*0.05)+spark(w*0.74,h*0.16,h*0.028);
    // price badge
    if(opt.price){ s+='<g transform="translate('+(w*0.8)+','+(h*0.16)+') rotate(-8)"><rect x="-44" y="-22" width="88" height="44" rx="22" fill="#1A1530"/><text x="0" y="7" fill="#fff" font-size="22" font-weight="700" text-anchor="middle">'+esc(opt.price)+'</text></g>'; }
    // headline pill
    var head=(opt.head||'NEW DROP').toUpperCase();
    s+='<g transform="translate('+(w*0.5)+','+(h*0.74)+')"><rect x="-'+(w*0.42)+'" y="-26" width="'+(w*0.84)+'" height="52" rx="26" fill="#1A1530" opacity="0.92"/><text x="0" y="8" fill="#fff" font-size="'+(w>500?26:22)+'" font-weight="700" text-anchor="middle">'+esc(head.length>34?head.slice(0,32)+'\u2026':head)+'</text></g>';
    // product name
    s+='<text x="'+(w*0.5)+'" y="'+(h*0.9)+'" fill="#1A1530" font-size="'+(w>500?34:26)+'" font-weight="700" text-anchor="middle">'+esc((opt.name||'').slice(0,26))+'</text>';
    // brand G chip
    s+='<g transform="translate(30,30) rotate(-6)"><rect x="-4" y="-4" width="40" height="40" rx="12" fill="#1A1530"/><text x="16" y="26" fill="#fff" font-size="24" font-weight="700" text-anchor="middle">G</text></g>';
    s+='</g></svg>';
    return s;
  }

  var BANNER_SIZES=[
    {key:'sq',label:'Post 1:1',w:600,h:600},
    {key:'story',label:'Story 9:16',w:360,h:640},
    {key:'wide',label:'Banner 16:9',w:700,h:394}
  ];

  /* ====================================================
     ROOMS
     ==================================================== */
  var modalWrap=$('modalWrap'), modalBody=$('modalBody');

  var ROOMS = {

    'Banner Studio': { icon:'ti-photo-star', blurb:'Paste a SKU \u2014 get scroll-stopping Gen-Z banners in every size. Pick a vibe, regenerate, then download the SVG.',
      render:function(seed){ return ''+
        '<div class="bs-step"><span class="bs-num">1</span> Describe your SKU</div>'+
        '<textarea class="rm-input bs-ta" id="bs-in" rows="2" placeholder="e.g. Y2K butterfly claw clips, pastel, $4 — playful summer">'+esc(seed||'')+'</textarea>'+
        '<div class="bs-step"><span class="bs-num">2</span> Pick a vibe</div>'+
        '<div class="bs-vibes" id="bs-vibes">'+
          ['Sunset Groove','Pop Punch','Cosmic Candy','Hot Citrus','Desert Disco'].map(function(v,i){return '<button class="bs-vibe'+(i===0?' on':'')+'" data-v="'+i+'">'+v+'</button>';}).join('')+
        '</div>'+
        '<button class="rm-cta" id="bs-go"><i class="ti ti-sparkles"></i> Generate banners</button>'+
        '<div class="bs-out" id="bs-out"></div>';
      },
      mount:function(seed){
        var vibe=0;
        $('bs-vibes').addEventListener('click',function(e){var b=e.target.closest('[data-v]');if(b){vibe=+b.dataset.v;[].forEach.call(this.children,function(c){c.classList.remove('on');});b.classList.add('on');}});
        function run(){
          var input=$('bs-in').value.trim()||'a cute gen-z product';
          var c=concept(input); var pal=V.palettes[vibe]; var head=c.heads[0]; var nm=c.kw; var pr=c.price;
          var html='';
          BANNER_SIZES.forEach(function(sz){
            var svg=bannerSVG({w:sz.w,h:sz.h,pal:pal,name:nm,head:head,price:pr});
            html+='<div class="bs-card"><div class="bs-label">'+sz.label+'</div><div class="bs-frame">'+svg+'</div>'+
              '<button class="bs-dl" data-svg="'+sz.key+'" data-w="'+sz.w+'" data-h="'+sz.h+'"><i class="ti ti-download"></i> Download SVG</button></div>';
          });
          html+='<button class="bs-regen" id="bs-regen"><i class="ti ti-refresh"></i> Regenerate copy</button>';
          $('bs-out').innerHTML=html;
          $('bs-out').dataset.input=input;
          $('bs-regen').addEventListener('click',run);
          [].forEach.call($('bs-out').querySelectorAll('.bs-dl'),function(btn){
            btn.addEventListener('click',function(){
              var svg=btn.parentNode.querySelector('svg').outerHTML;
              var blob=new Blob([svg],{type:'image/svg+xml'});
              var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='G-banner-'+btn.dataset.svg+'.svg'; a.click();
              setTimeout(function(){URL.revokeObjectURL(a.href);},500); toast('Downloaded');
            });
          });
        }
        $('bs-go').addEventListener('click',run);
        if(seed) run();
      }
    },

    'Idea Pop': { icon:'ti-bulb', blurb:'Type a product or trend, generate 6 named concepts with hooks. Tap one to send it to the Banner Studio.',
      render:function(){ return ''+
        '<div class="rm-row"><input class="rm-input" id="ip-in" placeholder="Type a product or trend, e.g. claw clips"><button class="rm-btn" id="ip-go"><i class="ti ti-bolt"></i> 6 ideas</button></div>'+
        '<div class="rm-list" id="ip-out"></div>';
      },
      mount:function(){
        var inp=$('ip-in'), out=$('ip-out');
        function run(){ var seed=inp.value.trim()||'viral gen-z product'; var html='';
          for(var i=0;i<6;i++){ var c=concept(seed+' '+i); html+='<div class="idea"><div class="idea-name">'+esc(c.name)+'</div><div class="idea-hook">'+esc(c.heads[0])+'</div><div class="idea-acts"><button class="cp" data-copy="'+esc(c.name+' \u2014 '+c.heads[0])+'"><i class="ti ti-copy"></i></button><button class="idea-banner" data-seed="'+esc(seed)+'"><i class="ti ti-photo-star"></i></button></div></div>'; }
          out.innerHTML=html;
        }
        $('ip-go').addEventListener('click',run); inp.addEventListener('keydown',function(e){if(e.key==='Enter')run();}); run();
        out.addEventListener('click',function(e){
          var cp=e.target.closest('[data-copy]'), bn=e.target.closest('[data-seed]');
          if(cp){ if(navigator.clipboard)navigator.clipboard.writeText(cp.getAttribute('data-copy')); toast('Copied'); }
          else if(bn){ openRoom('Banner Studio', bn.getAttribute('data-seed')); }
        });
      }
    },

    'Copy Desk': { icon:'ti-pencil', blurb:'Draft a tagline, headlines and a caption from your product. Edit any line, copy what you love, save it.',
      render:function(){
        var s=dget('Copy Desk',{tag:'',heads:[],cap:''});
        return ''+
        '<div class="rm-row"><input class="rm-input" id="cd-in" placeholder="What are you selling? (be specific)"><button class="rm-btn" id="cd-go"><i class="ti ti-sparkles"></i> Draft</button></div>'+
        '<div class="cd-field"><label>Tagline</label><div class="editable" id="cd-tag" contenteditable="true">'+esc(s.tag||'')+'</div></div>'+
        '<div class="cd-field"><label>Headlines</label><div id="cd-heads"></div></div>'+
        '<div class="cd-field"><label>Caption <span id="cd-count" class="count"></span></label><div class="editable cap-ed" id="cd-cap" contenteditable="true">'+esc(s.cap||'')+'</div></div>'+
        '<button class="rm-cta" id="cd-save"><i class="ti ti-device-floppy"></i> Save to device</button>';
      },
      mount:function(){
        var s=dget('Copy Desk',{tag:'',heads:[],cap:''}), hb=$('cd-heads');
        function drawHeads(a){ hb.innerHTML=a.map(function(h){return '<div class="line"><div class="editable" contenteditable="true">'+esc(h)+'</div><button class="cp" data-copy="'+esc(h)+'"><i class="ti ti-copy"></i></button></div>';}).join(''); }
        drawHeads(s.heads&&s.heads.length?s.heads:['']);
        function count(){ var n=$('cd-cap').innerText.length; $('cd-count').textContent=n+' chars'; $('cd-count').classList.toggle('over',n>220); }
        $('cd-cap').addEventListener('input',count); count();
        $('cd-go').addEventListener('click',function(){ var c=concept($('cd-in').value.trim()||'this product'); $('cd-tag').textContent=c.name; drawHeads(c.heads); $('cd-cap').textContent=c.cap; count(); });
        hb.addEventListener('click',function(e){var b=e.target.closest('[data-copy]');if(b){if(navigator.clipboard)navigator.clipboard.writeText(b.getAttribute('data-copy'));toast('Copied');}});
        $('cd-save').addEventListener('click',function(){ var heads=[].map.call(hb.querySelectorAll('.editable'),function(e){return e.innerText;}); dset('Copy Desk',{tag:$('cd-tag').innerText,heads:heads,cap:$('cd-cap').innerText}); toast('Saved on this device'); });
      }
    },

    'Design Lab': { icon:'ti-palette', blurb:'Generate a visual direction from your product \u2014 palette, type and a hero-shot recipe. Click a swatch to copy its hex.',
      render:function(){ return '<div class="rm-row"><input class="rm-input" id="dl-in" placeholder="Describe the product / vibe"><button class="rm-btn" id="dl-go"><i class="ti ti-color-swatch"></i> Look</button></div><div id="dl-out"></div>'; },
      mount:function(){
        function run(){ var c=concept($('dl-in').value.trim()||'pastel product');
          var sw=c.palette.map(function(h){return '<button class="swatch-chip" data-copy="'+h+'" style="background:'+h+'"><span>'+h+'</span></button>';}).join('');
          $('dl-out').innerHTML='<div class="dl-card"><div class="dl-pal-name">'+esc(c.palName)+'</div><div class="swatches">'+sw+'</div><div class="dl-meta"><b>Type:</b> '+esc(c.type)+'</div><div class="dl-meta"><b>Hero shot:</b> '+esc(c.shot)+'</div><button class="rm-cta" id="dl-banner"><i class="ti ti-photo-star"></i> Use this in Banner Studio</button></div>';
          $('dl-banner').addEventListener('click',function(){ openRoom('Banner Studio',$('dl-in').value.trim()); });
        }
        $('dl-go').addEventListener('click',run); run();
        $('dl-out').addEventListener('click',function(e){var b=e.target.closest('[data-copy]');if(b){if(navigator.clipboard)navigator.clipboard.writeText(b.getAttribute('data-copy'));toast('Copied '+b.getAttribute('data-copy'));}});
      }
    },

    'SKU Stories': { icon:'ti-package', blurb:'Add products, each gets an auto selling-story. Make a banner for any item in one tap. Saves on device.',
      render:function(){ return '<div class="rm-row"><input class="rm-input" id="sk-name" placeholder="Product name"><input class="rm-input" id="sk-price" placeholder="$" style="max-width:84px"><button class="rm-btn" id="sk-add"><i class="ti ti-plus"></i></button></div><div class="rm-list" id="sk-list"></div>'; },
      mount:function(){
        var list=dget('SKU Stories',[]);
        function draw(){
          $('sk-list').innerHTML=list.length?list.map(function(s,i){return '<div class="sku"><div class="sku-top"><b>'+esc(s.name)+'</b><span class="sku-price">'+esc(s.price||'')+'</span><button class="sku-banner" data-i="'+i+'"><i class="ti ti-photo-star"></i></button><button class="sku-x" data-x="'+i+'"><i class="ti ti-x"></i></button></div><div class="sku-story">'+esc(s.story)+'</div></div>';}).join(''):'<div class="rm-empty">No products yet \u2014 add one above.</div>';
        }
        draw();
        $('sk-add').addEventListener('click',function(){ var n=$('sk-name').value.trim(); if(!n) return; var c=concept(n); list.push({name:n,price:$('sk-price').value.trim(),story:c.cap}); dset('SKU Stories',list); $('sk-name').value='';$('sk-price').value=''; draw(); });
        $('sk-list').addEventListener('click',function(e){
          var x=e.target.closest('[data-x]'), b=e.target.closest('[data-i]');
          if(x){ list.splice(+x.dataset.x,1); dset('SKU Stories',list); draw(); }
          else if(b){ var s=list[+b.dataset.i]; openRoom('Banner Studio', s.name+(s.price?(' '+s.price):'')); }
        });
      }
    },

    'Wireframe': { icon:'ti-layout-2', blurb:'Stack landing-page sections, reorder them, remove what you don\u2019t need. Saves automatically.',
      render:function(){ return '<div class="wf-palette" id="wf-pal">'+['Hero','Product grid','Big quote','Feature row','Email signup','Footer CTA'].map(function(b){return '<button class="wf-add" data-block="'+b+'">+ '+b+'</button>';}).join('')+'</div><div class="wf-canvas" id="wf-canvas"></div>'; },
      mount:function(){
        var blocks=dget('Wireframe',['Hero','Product grid','Footer CTA']);
        var IC={'Hero':'ti-photo','Product grid':'ti-grid-dots','Big quote':'ti-quote','Feature row':'ti-layout-columns','Email signup':'ti-mail','Footer CTA':'ti-rocket'};
        function draw(){
          $('wf-canvas').innerHTML=blocks.length?blocks.map(function(b,i){return '<div class="wf-block"><span class="wf-ic"><i class="ti '+(IC[b]||'ti-square')+'"></i></span><span class="wf-name">'+esc(b)+'</span><span class="wf-ctrls"><button data-up="'+i+'" '+(i===0?'disabled':'')+'><i class="ti ti-chevron-up"></i></button><button data-down="'+i+'" '+(i===blocks.length-1?'disabled':'')+'><i class="ti ti-chevron-down"></i></button><button data-del="'+i+'"><i class="ti ti-x"></i></button></span></div>';}).join(''):'<div class="rm-empty">Add a section to start your page.</div>';
          dset('Wireframe',blocks);
        }
        draw();
        $('wf-pal').addEventListener('click',function(e){var b=e.target.closest('[data-block]');if(b){blocks.push(b.dataset.block);draw();}});
        $('wf-canvas').addEventListener('click',function(e){var u=e.target.closest('[data-up]'),d=e.target.closest('[data-down]'),x=e.target.closest('[data-del]');if(u){var i=+u.dataset.up,t=blocks[i-1];blocks[i-1]=blocks[i];blocks[i]=t;draw();}else if(d){var j=+d.dataset.down,t2=blocks[j+1];blocks[j+1]=blocks[j];blocks[j]=t2;draw();}else if(x){blocks.splice(+x.dataset.del,1);draw();}});
      }
    },

    'Launch Pad': { icon:'ti-rocket', blurb:'A launch checklist with a live progress bar. Tick tasks, add your own \u2014 it all saves.',
      render:function(){ return '<div class="lp-prog"><div class="lp-bar" id="lp-bar"></div></div><div id="lp-list"></div><div class="rm-row" style="margin-top:10px"><input class="rm-input" id="lp-in" placeholder="Add a launch task"><button class="rm-btn" id="lp-add"><i class="ti ti-plus"></i></button></div>'; },
      mount:function(){
        var tasks=dget('Launch Pad',[{t:'Lock the product & price',d:true},{t:'Write & approve copy',d:false},{t:'Make the banners',d:false},{t:'Build landing page',d:false},{t:'Schedule teaser posts',d:false},{t:'Go live \u{1F680}',d:false}]);
        function draw(){ $('lp-list').innerHTML=tasks.map(function(t,i){return '<label class="lp-task"><input type="checkbox" data-i="'+i+'" '+(t.d?'checked':'')+'><span class="'+(t.d?'done':'')+'">'+esc(t.t)+'</span></label>';}).join(''); var done=tasks.filter(function(t){return t.d;}).length; $('lp-bar').style.width=Math.round(done/tasks.length*100)+'%'; dset('Launch Pad',tasks); }
        draw();
        $('lp-list').addEventListener('change',function(e){var c=e.target.closest('[data-i]');if(c){tasks[+c.dataset.i].d=c.checked;draw();}});
        $('lp-add').addEventListener('click',function(){var v=$('lp-in').value.trim();if(v){tasks.push({t:v,d:false});$('lp-in').value='';draw();}});
      }
    },

    'Auto Flows': { icon:'ti-bolt', blurb:'Chain steps into an automation \u2014 add, reorder, remove. Design how a drop moves from idea to live.',
      render:function(){ return '<div class="wf-palette" id="af-pal">'+['Draft copy','Make banners','Team review','Approve','Schedule','Launch','Notify team'].map(function(b){return '<button class="wf-add" data-step="'+b+'">+ '+b+'</button>';}).join('')+'</div><div class="af-flow" id="af-flow"></div>'; },
      mount:function(){
        var steps=dget('Auto Flows',['Draft copy','Make banners','Approve','Launch']);
        function draw(){ $('af-flow').innerHTML=steps.length?steps.map(function(s,i){return (i?'<span class="af-arrow"><i class="ti ti-arrow-down"></i></span>':'')+'<div class="af-step"><span>'+esc(s)+'</span><span class="wf-ctrls"><button data-up="'+i+'" '+(i===0?'disabled':'')+'><i class="ti ti-chevron-up"></i></button><button data-del="'+i+'"><i class="ti ti-x"></i></button></span></div>';}).join(''):'<div class="rm-empty">Add steps to build a flow.</div>'; dset('Auto Flows',steps); }
        draw();
        $('af-pal').addEventListener('click',function(e){var b=e.target.closest('[data-step]');if(b){steps.push(b.dataset.step);draw();}});
        $('af-flow').addEventListener('click',function(e){var u=e.target.closest('[data-up]'),x=e.target.closest('[data-del]');if(u){var i=+u.dataset.up,t=steps[i-1];steps[i-1]=steps[i];steps[i]=t;draw();}else if(x){steps.splice(+x.dataset.del,1);draw();}});
      }
    },

    'Academy': { icon:'ti-school', blurb:'Bite-size lessons. Mark them done to track your streak \u2014 saved on device.',
      render:function(){ return '<div class="ac-prog" id="ac-prog"></div><div class="rm-list" id="ac-list"></div>'; },
      mount:function(){
        var done=dget('Academy',{});
        function draw(){ $('ac-list').innerHTML=V.lessons.map(function(l,i){var c=!!done[i];return '<div class="lesson"><span class="les-ic"><i class="ti '+(c?'ti-circle-check':'ti-player-play')+'"></i></span><span class="les-t">'+esc(l)+'</span><button class="les-btn" data-i="'+i+'">'+(c?'Done':'Start')+'</button></div>';}).join(''); var n=Object.keys(done).filter(function(k){return done[k];}).length; $('ac-prog').innerHTML='<b>'+n+'/'+V.lessons.length+'</b> lessons complete'; }
        draw();
        $('ac-list').addEventListener('click',function(e){var b=e.target.closest('[data-i]');if(b){done[b.dataset.i]=!done[b.dataset.i];dset('Academy',done);draw();}});
      }
    }
  };

  /* ---------- open/close ---------- */
  function openRoom(name, seed){
    var r=ROOMS[name]; if(!r){ toast('Opening '+name+'\u2026'); return; }
    $('modalIco').innerHTML='<i class="ti '+r.icon+'"></i>';
    $('modalTitle').textContent=name;
    $('modalBlurb').textContent=r.blurb;
    modalBody.innerHTML='<div class="rm-tool">'+r.render(seed)+'</div>';
    modalWrap.hidden=false; document.body.style.overflow='hidden';
    if(r.mount) try{ r.mount(seed); }catch(e){ console.error(e); }
  }
  function closeRoom(){ modalWrap.hidden=true; document.body.style.overflow=''; }
  $('modalX').addEventListener('click',closeRoom);
  modalWrap.addEventListener('click',function(e){ if(e.target===modalWrap) closeRoom(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') closeRoom(); });
  var roomEls=document.querySelectorAll('[data-room]');
  for(var ri=0;ri<roomEls.length;ri++){ (function(el){ el.addEventListener('click',function(ev){ if(editing) return; ev.preventDefault(); openRoom(el.getAttribute('data-room')); }); })(roomEls[ri]); }
  $('tourBtn').addEventListener('click',function(){ if(!editing) openRoom('Banner Studio'); });
  // hero "Start a drop" already has data-room="Launch Pad"

  /* ---------- install ---------- */
  var deferred=null, installBar=$('install'), installLabel=installBar.querySelector('span'), installBtn=$('installBtn');
  function isStandalone(){ return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone===true; }
  function isiOS(){ return /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream; }
  window.addEventListener('beforeinstallprompt',function(e){ e.preventDefault(); deferred=e; if(!localStorage.getItem('goo.installDismissed')&&!isStandalone()){ installLabel.textContent='Add G to your home screen'; installBtn.style.display=''; installBar.hidden=false; } });
  installBtn.addEventListener('click',function(){ if(deferred){ deferred.prompt(); deferred.userChoice.then(function(){ deferred=null; installBar.hidden=true; }); } });
  $('installX').addEventListener('click',function(){ installBar.hidden=true; localStorage.setItem('goo.installDismissed','1'); });
  window.addEventListener('appinstalled',function(){ installBar.hidden=true; toast('Installed \u2014 find G on your home screen'); });
  if(isiOS()&&!isStandalone()&&!localStorage.getItem('goo.installDismissed')){ installLabel.textContent='Install: tap Share, then \u201CAdd to Home Screen\u201D'; installBtn.style.display='none'; installBar.hidden=false; }

  if('serviceWorker' in navigator && location.protocol.indexOf('http')===0){ window.addEventListener('load',function(){ navigator.serviceWorker.register('./sw.js').catch(function(){}); }); }
})();
