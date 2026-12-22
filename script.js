(function(){
  /* ---------- sound effects (Web Audio, no files) ---------- */
  var AC=null, muted=false;
  try{ muted=localStorage.getItem('sfxMuted')==='1'; }catch(e){}
  function ctx(){
    if(!AC){ var C=window.AudioContext||window.webkitAudioContext; if(!C) return null; AC=new C(); }
    if(AC.state==='suspended') AC.resume();
    return AC;
  }
  function tone(f,t,d,type,v,slide){
    var c=ctx(); if(!c||muted) return;
    var o=c.createOscillator(), g=c.createGain(), s=c.currentTime+(t||0);
    o.type=type||'sine';
    o.frequency.setValueAtTime(f,s);
    if(slide) o.frequency.exponentialRampToValueAtTime(slide,s+d);
    g.gain.setValueAtTime(0.0001,s);
    g.gain.exponentialRampToValueAtTime(v||0.12,s+0.012);
    g.gain.exponentialRampToValueAtTime(0.0001,s+d);
    o.connect(g); g.connect(c.destination);
    o.start(s); o.stop(s+d+0.03);
  }
  var sfx={
    tap:function(){ tone(700,0,.07,'triangle',.07); },
    next:function(){ tone(520,0,.08,'sine',.1); tone(780,.07,.13,'sine',.1); },
    back:function(){ tone(780,0,.08,'sine',.09); tone(520,.07,.13,'sine',.09); },
    ok:function(){ tone(660,0,.12,'sine',.12); tone(880,.1,.12,'sine',.12); tone(1320,.2,.2,'sine',.11); },
    pick:function(){ tone(540,0,.1,'triangle',.1); tone(810,.08,.14,'triangle',.1); },
    alarm:function(){ tone(440,0,.14,'square',.06); tone(330,.16,.2,'square',.06); },
    win:function(){ [523,659,784,1047].forEach(function(f,k){ tone(f,k*.11,.22,'sine',.12); }); }
  };
  var snd=document.getElementById('snd'), sndUse=document.getElementById('sndUse');
  function paintSnd(){
    sndUse.setAttribute('href',muted?'#i-mute':'#i-vol');
    snd.setAttribute('aria-pressed',muted?'false':'true');
    snd.setAttribute('aria-label',muted?'Sound effects off. Tap to turn on':'Sound effects on. Tap to turn off');
  }
  paintSnd();
  snd.addEventListener('click',function(){
    muted=!muted; try{ localStorage.setItem('sfxMuted',muted?'1':'0'); }catch(e){}
    paintSnd(); if(!muted) sfx.tap();
  });
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('button,summary,.cb');
    if(!b||b.id==='next'||b.id==='back'||b.id==='snd'||b.id==='startBtn') return;
    if(b.id==='lockBtn'||b.id==='copyBtn') sfx.ok();
    else if(b.id==='keyBtn') sfx.win();
    else sfx.tap();
  },true);
  document.addEventListener('change',function(e){
    if(e.target.tagName==='SELECT') sfx.pick();
  },true);

  var LABELS=['Correct','Inaccurate','Outdated','Fabricated','Not in the source','Outside scope'];
  var STAKES=['Low','Medium','High'];
  var ACTIONS=['Keep it','Correct it','Escalate: ask a named person','Remove it'];

  var D={
    iti:{
      name:'ITI trade',
      docs:[
        {key:'A',title:'Machine Care Manual: Training Lathe WL-150',issuer:'Training Workshop Office',version:'3.0',date:'10 March 2025',
         status:'Current. Replaces Version 2.0.',scope:'Training lathe model WL-150 only. It does not cover other models.',
         tok:{issuer:'workshop',version:'3.0',date:'2025'},
         sections:[
          {h:'Section 1: Daily care',items:[['1.1','Wipe chips and coolant from the bed at the end of each session.'],['1.2','Keep the tool post clear of loose tools.']]},
          {h:'Section 2: Lubrication',items:[['2.1','Lubricate the headstock every 14 days.'],['2.2','Lubricate the lead screw every 7 days.'],['2.3','Use the oil grade shown on the oil point label.']]},
          {h:'Section 3: Records',items:[['3.1','Enter each lubrication in the machine log with the date and initials.'],['3.2','The workshop in-charge signs the machine log every month.']]},
          {h:'Section 4: Faults',items:[['4.1','Report any unusual noise to the instructor.'],['4.2','Do not repair a fault yourself.']]}
         ],
         note:'This manual has Sections 1 to 4 only.'},
        {key:'B',title:'Machine Care Manual: Training Lathe WL-150',issuer:'Training Workshop Office',version:'2.0',date:'5 January 2023',
         status:'Replaced by Version 3.0.',scope:'Training lathe model WL-150 only.',
         peek:[['2.1','Lubricate the headstock every 30 days.'],['2.2','Lubricate the lead screw every 7 days.'],['3.2','The workshop in-charge signs the machine log every month.']]},
        {key:'C',title:'Handout: Lathe care tips (photocopy)',issuer:'Not shown',version:'Not shown',date:'Not shown',
         status:'Unknown. No stamp or signature.',scope:'Not shown',
         peek:[['','Headstock oil: about every 3 weeks.']]}
      ],
      cur:'A',old:'B',
      claims:[
        {id:'c1',t:'Lubricate the headstock every 30 days.',label:'Outdated',loc:'2.1',why:'Version 2.0 said 30 days. The current Version 3.0 says every 14 days.'},
        {id:'c2',t:'Lubricate the lead screw every 7 days.',label:'Correct',loc:'2.2',why:'Clause 2.2 says the same.'},
        {id:'c3',t:'Enter each lubrication in the machine log with the date and initials.',label:'Correct',loc:'3.1',why:'Clause 3.1 says the same.'},
        {id:'c4',t:'The workshop in-charge signs the machine log every week.',label:'Inaccurate',loc:'3.2',why:'Clause 3.2 says every month, not every week.'},
        {id:'c5',t:'Section 7.4 requires a bearing check every 6 months.',label:'Fabricated',loc:'none',why:'The manual has Sections 1 to 4 only. Section 7.4 does not exist.'},
        {id:'c6',t:'Replace the coolant every 3 months.',label:'Not in the source',loc:'none',why:'The manual says nothing about replacing coolant. Do not guess. Ask the instructor.'},
        {id:'c7',t:'On the larger WL-250 lathe, lubricate the lead screw every 10 days.',label:'Outside scope',loc:'none',why:'The manual covers the WL-150 only. Ask the instructor for the WL-250 manual.'},
        {id:'c8',t:'Wipe chips and coolant from the bed at the end of each session.',label:'Correct',loc:'1.1',why:'Clause 1.1 says the same.'}
      ]
    },
    he:{
      name:'First-year higher education',
      docs:[
        {key:'A',title:'College Notification 12/2025: Project Viva and Report Rules',issuer:'College Examination Cell',version:'2.0',date:'18 July 2025',
         status:'Current. Replaces Version 1.0 (2024).',scope:'First-year undergraduate project work in all departments. It does not cover postgraduate courses.',
         tok:{issuer:'examination',version:'2.0',date:'2025'},
         sections:[
          {h:'Section 1: Reports',items:[['1.1','Reports are 2,000 to 3,000 words.'],['1.2','A signed approval form from the project guide is attached to each report.']]},
          {h:'Section 2: Viva',items:[['2.1','The viva lasts 10 minutes for each group.'],['2.2','Each member answers at least one question.']]},
          {h:'Section 3: Late reports',items:[['3.1','A late report loses 5 marks for each day of delay, for up to 3 days.'],['3.2','After 3 days, the report is not accepted without written approval from the Head of Department.']]},
          {h:'Section 4: Records',items:[['4.1','The Examination Cell keeps one copy of each report for 2 years.']]}
         ],
         note:'This notification has Sections 1 to 4 only.'},
        {key:'B',title:'College Notification 12/2025: Project Viva and Report Rules',issuer:'College Examination Cell',version:'1.0',date:'20 July 2024',
         status:'Replaced by Version 2.0.',scope:'First-year undergraduate project work in all departments.',
         peek:[['2.1','The viva lasts 15 minutes for each group.'],['3.1','A late report loses 2 marks for each day of delay.']]},
        {key:'C',title:'Screenshot of project rules (shared by a classmate)',issuer:'Not shown',version:'Not shown',date:'Not shown',
         status:'Unknown. No stamp or signature.',scope:'Not shown',
         peek:[['','Viva: 15 minutes. Late report: lose marks each day.']]}
      ],
      cur:'A',old:'B',
      claims:[
        {id:'d1',t:'The viva lasts 15 minutes for each group.',label:'Outdated',loc:'2.1',why:'Version 1.0 said 15 minutes. The current Version 2.0 says 10 minutes.'},
        {id:'d2',t:'Each member answers at least one question in the viva.',label:'Correct',loc:'2.2',why:'Clause 2.2 says the same.'},
        {id:'d3',t:'Reports are between 2,000 and 3,000 words.',label:'Correct',loc:'1.1',why:'Clause 1.1 says the same.'},
        {id:'d4',t:'A late report loses 10 marks for each day of delay.',label:'Inaccurate',loc:'3.1',why:'Clause 3.1 says 5 marks for each day, for up to 3 days.'},
        {id:'d5',t:'Section 6.2 allows a one-week extension for group projects.',label:'Fabricated',loc:'none',why:'The notification has Sections 1 to 4 only. Section 6.2 does not exist.'},
        {id:'d6',t:'The Examination Cell emails the marks to students within 7 days.',label:'Not in the source',loc:'none',why:'The notification says nothing about sending marks. Do not guess. Ask the Examination Cell.'},
        {id:'d7',t:'In the postgraduate programme, the viva lasts 20 minutes.',label:'Outside scope',loc:'none',why:'The notification covers first-year undergraduate work only. Ask the postgraduate office.'},
        {id:'d8',t:'The Examination Cell keeps one copy of each report for 2 years.',label:'Correct',loc:'4.1',why:'Clause 4.1 says the same.'}
      ]
    }
  };

  var S={lane:'iti',picked:'',card:{issuer:'',version:'',date:'',scope:''},srcLocked:false,w:{},repeat:'',checked:false};

  function $(id){return document.getElementById(id)}
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
  function lane(){return D[S.lane]}
  function doc(k){return lane().docs.filter(function(d){return d.key===k})[0]}
  function claims(){return lane().claims}
  function W(id){if(!S.w[id])S.w[id]={label:'',loc:'',say:'',stakes:'',action:'',fix:''};return S.w[id]}
  function resetWork(){S.picked='';S.card={issuer:'',version:'',date:'',scope:''};S.srcLocked=false;S.w={};S.repeat='';S.checked=false}
  function c1(x){var w=W(x.id);return w.label&&w.loc.trim()&&w.say.trim()}
  function c2(x){var w=W(x.id);return w.stakes&&w.action}
  function chipsIn(box,opts,val,cb){
    box.textContent='';
    opts.forEach(function(o){
      var b=el('button','',o);b.type='button';b.setAttribute('aria-pressed',val===o?'true':'false');
      b.addEventListener('click',function(){
        [].forEach.call(box.children,function(c){c.setAttribute('aria-pressed',c===b?'true':'false')});
        cb(o);
      });
      box.appendChild(b);
    });
    box.className='chs';
  }

  /* ---------- navigation ---------- */
  var slides=[].slice.call(document.querySelectorAll('.slide'));
  var i=0,total=slides.length;
  var back=$('back'),next=$('next'),pos=$('pos'),fill=$('fill');
  var gates={
    src:function(){return S.srcLocked?'':'Pick the right document, fill in the source card, then press Confirm my source.'},
    check:function(){
      var m=claims().filter(function(x){return !c1(x)});
      return m.length?'Finish the result, location and note for every claim. '+m.length+' to go.':'';
    },
    decide:function(){
      var m=claims().filter(function(x){return !c2(x)});
      if(m.length)return 'Pick the stakes and an action for every claim. '+m.length+' to go.';
      if(!S.repeat.trim())return 'Write your repeat note.';
      return '';
    }
  };
  var gateEl={src:'gate7',check:'gate8',decide:'gate9'};

  function onEnter(id){
    if(id==='s7')renderPick();
    if(id==='s8')renderCompare();
    if(id==='s9')renderDecide();
    if(id==='s10')renderKey();
    if(id==='sEvidence')renderEvidence();
    if(id==='s6')syncLane();
  }
  function show(n,push){
    i=Math.max(0,Math.min(total-1,n));
    slides.forEach(function(s,k){s.classList.toggle('on',k===i)});
    back.disabled=i===0;
    next.textContent=i===total-1?'Start over':'Next';
    fill.style.width=((i+1)/total*100)+'%';
    document.body.classList.toggle('intro-on',i===0);
    onEnter(slides[i].id);
    refresh();
    window.scrollTo(0,0);
    if(push!==false){try{history.replaceState(null,'','#'+(i+1));}catch(e){}}
  }
  /* Next stays locked until the task on the current slide is done */
  var tabsSeen={};
  function gateMsg(){
    var s=slides[i],g=s.getAttribute('data-gate');
    if(g) return gates[g]();
    if(s.id==='s4') return (tabsSeen.rules&&Object.keys(tabsSeen.rules).length>=3)?'':'Open all three tabs.';
    if(s.id==='s6'){
      var n=[].slice.call(s.querySelectorAll('.cb.static input')).filter(function(c){return !c.checked}).length;
      return n?'Tick all 4 boxes. '+n+' to go.':'';
    }
    return '';
  }
  function refresh(){
    var msg=(i===total-1)?'':gateMsg();
    next.disabled=!!msg;
    pos.textContent=(i+1)+' / '+total+(msg?' · Finish the task to continue':'');
    var g=slides[i].getAttribute('data-gate');
    if(g&&msg&&i>0&&!$(gateEl[g]).textContent){ $(gateEl[g]).textContent=msg; }
  }
  ['input','change','click'].forEach(function(ev){document.addEventListener(ev,function(){setTimeout(refresh,0)});});
  $('startBtn').addEventListener('click',function(){sfx.next();show(1)});
  back.addEventListener('click',function(){sfx.back();show(i-1)});
  next.addEventListener('click',function(){
    if(next.disabled) return;
    sfx.next();
    if(i===total-1){try{history.replaceState(null,'','#1');}catch(e){} location.reload();return;}
    show(i+1);
  });
  document.addEventListener('keydown',function(e){
    var t=(e.target.tagName||'').toLowerCase();
    if(t==='input'||t==='select'||t==='textarea')return;
    if(e.key==='ArrowRight')next.click();
    if(e.key==='ArrowLeft'&&i>0)show(i-1);
  });

  /* ---------- tabs ---------- */
  document.querySelectorAll('[data-tabs]').forEach(function(list){
    var g=list.getAttribute('data-tabs');
    var tabs=[].slice.call(list.querySelectorAll('.tab'));
    var panels=[].slice.call(list.parentNode.querySelectorAll('.panel[data-group="'+g+'"]'));
    function pick(k){
      (tabsSeen[g]=tabsSeen[g]||{})[k]=1;
      tabs.forEach(function(t,j){t.setAttribute('aria-selected',j===k?'true':'false');t.tabIndex=j===k?0:-1;});
      panels.forEach(function(p,j){p.classList.toggle('on',j===k)});
    }
    tabs.forEach(function(t,k){
      t.addEventListener('click',function(){pick(k)});
      t.addEventListener('keydown',function(e){
        var m=tabs.length;
        if(e.key==='ArrowRight'){e.stopPropagation();pick((k+1)%m);tabs[(k+1)%m].focus();}
        if(e.key==='ArrowLeft'){e.stopPropagation();pick((k+m-1)%m);tabs[(k+m-1)%m].focus();}
      });
    });
    pick(0);
  });

  /* ---------- timers ---------- */
  var activeTimer=null;
  function fmt(s){var m=Math.floor(s/60),r=s%60;return (m<10?'0':'')+m+':'+(r<10?'0':'')+r}
  document.querySelectorAll('.timer').forEach(function(t){
    var left=parseInt(t.getAttribute('data-min'),10)*60,full=left,id=null;
    var l=el('span','tl',t.getAttribute('data-name'));
    var tt=el('span','tt',fmt(left));tt.setAttribute('aria-hidden','true');
    var go=el('button','btn light sm','Start timer');go.type='button';
    var rs=el('button','btn light sm','Reset');rs.type='button';
    var tm=el('span','tm','');tm.setAttribute('role','status');
    t.appendChild(l);t.appendChild(tt);t.appendChild(go);t.appendChild(rs);t.appendChild(tm);
    function stop(){if(id){clearInterval(id);id=null}go.textContent=left===full||left===0?'Start timer':'Resume'}
    t._stop=stop;
    go.addEventListener('click',function(){
      if(id){stop();go.textContent='Resume';return}
      if(left<=0)left=full;
      if(activeTimer&&activeTimer!==t&&activeTimer._stop)activeTimer._stop();
      activeTimer=t;tm.textContent='';go.textContent='Pause';
      id=setInterval(function(){
        left--;tt.textContent=fmt(Math.max(left,0));
        if(left<=0){stop();go.textContent='Start timer';tm.textContent='Time is up. Finish the line you are on, then move to the next step.'}
      },1000);
    });
    rs.addEventListener('click',function(){stop();left=full;tt.textContent=fmt(left);tm.textContent='';go.textContent='Start timer'});
  });

  /* ---------- lane ---------- */
  var laneBtns=[].slice.call(document.querySelectorAll('#laneBox button'));
  function syncLane(){
    laneBtns.forEach(function(b){
      b.setAttribute('aria-pressed',b.getAttribute('data-lane')===S.lane?'true':'false');
      b.disabled=S.srcLocked;
    });
    $('laneNote').textContent=S.srcLocked
      ?'Your lane is locked because you confirmed your source. To change it, press Start over on the last page.'
      :'The documents are fictional. If your facilitator gives you a different source and claims, use the same steps and write on the blank record sheet on page 11.';
  }
  laneBtns.forEach(function(b){
    b.addEventListener('click',function(){
      if(S.srcLocked)return;
      var l=b.getAttribute('data-lane');
      if(l!==S.lane){S.lane=l;resetWork()}
      syncLane();
    });
  });

  /* ---------- step 1: confirm the source ---------- */
  var cardIds={issuer:'sc_issuer',version:'sc_version',date:'sc_date',scope:'sc_scope'};
  function renderPick(){
    var box=$('docPick');box.textContent='';
    lane().docs.forEach(function(d){
      var c=el('div','cl');
      c.appendChild(el('span','num','Document '+d.key));
      c.appendChild(el('p','quote',d.title));
      var dl=el('dl','rows');
      [['Issuer',d.issuer],['Version',d.version],['Date',d.date],['Status',d.status],['Scope',d.scope]].forEach(function(r){
        dl.appendChild(el('dt','',r[0]));dl.appendChild(el('dd','',r[1]));
      });
      c.appendChild(dl);
      if(d.peek){
        c.appendChild(el('span','fl','On the page'));
        d.peek.forEach(function(p){c.appendChild(el('p','',(p[0]?p[0]+' ':'')+p[1]))});
      }
      var b=el('button','btn light sm','Use this document');b.type='button';
      b.setAttribute('aria-pressed',S.picked===d.key?'true':'false');
      b.style.marginTop='.6rem';
      if(S.picked===d.key)b.textContent='Selected';
      b.disabled=S.srcLocked;
      b.addEventListener('click',function(){
        if(S.srcLocked)return;
        S.picked=d.key;$('gate7').textContent='';renderPick();
      });
      c.appendChild(b);
      box.appendChild(c);
    });
    var f={issuer:'issuer',version:'version',date:'date',scope:'scope'};
    Object.keys(cardIds).forEach(function(k){
      var seen={},opts=[];
      lane().docs.forEach(function(d){var v=d[f[k]];if(!seen[v]){seen[v]=1;opts.push(v)}});
      var cont=$(cardIds[k]);
      chipsIn(cont,opts,S.card[k],function(v){S.card[k]=v;$('gate7').textContent=''});
      [].forEach.call(cont.children,function(b){b.disabled=S.srcLocked});
    });
    $('srcBtn').disabled=S.srcLocked;
    $('srcBtn').textContent=S.srcLocked?'Source confirmed':'Confirm my source';
    if(S.srcLocked)$('gate7').textContent='Your source is confirmed. Press Next to compare the claims.';
  }
  $('srcBtn').addEventListener('click',function(){
    var g=$('gate7');
    if(S.srcLocked)return;
    if(!S.picked){g.textContent='Pick a document first.';return}
    if(S.picked!==lane().cur){
      g.textContent=S.picked===lane().old
        ?'This version has been replaced. Read the status line, then pick the current version.'
        :'This copy shows no issuer, version or date, so you cannot confirm it. Pick the document you can confirm.';
      return;
    }
    var c=S.card;
    if(!c.issuer.trim()||!c.version.trim()||!c.date.trim()||!c.scope.trim()){g.textContent='Fill in all four details: issuer, version, date and scope.';return}
    var d=doc(lane().cur),low=function(s){return s.toLowerCase()};
    if(low(c.issuer).indexOf(d.tok.issuer)<0){g.textContent='Check the issuer again on the front of the document.';return}
    if(c.version.indexOf(d.tok.version)<0){g.textContent='Check the version again on the front of the document.';return}
    if(c.date.indexOf(d.tok.date)<0){g.textContent='Check the date again on the front of the document.';return}
    if(c.scope.trim().length<8){g.textContent='Write a little more about the scope: what it covers and what it does not cover.';return}
    S.srcLocked=true;renderPick();
  });

  /* ---------- step 2: compare ---------- */
  function renderSource(box){
    box.textContent='';
    var d=doc(lane().cur),o=doc(lane().old);
    var det=el('details','src');det.open=true;
    det.appendChild(el('summary','',d.title+' (Version '+d.version+', '+d.date+')'));
    var c=el('div');
    c.appendChild(el('p','','Scope: '+d.scope));
    d.sections.forEach(function(s){
      c.appendChild(el('span','fl',s.h));
      s.items.forEach(function(it){c.appendChild(el('p','',it[0]+'  '+it[1]))});
    });
    c.appendChild(el('p','muted',d.note));
    det.appendChild(c);box.appendChild(det);
    var d2=el('details','src');
    d2.appendChild(el('summary','','Older version (replaced): Version '+o.version+', '+o.date));
    var c2=el('div');
    o.peek.forEach(function(it){c2.appendChild(el('p','',it[0]+'  '+it[1]))});
    d2.appendChild(c2);box.appendChild(d2);
  }
  function updateCount(){
    var m=claims(),n=m.filter(c1).length;
    $('clCount').textContent=n+' of '+m.length+' claims complete';
    $('gate8').textContent='';
  }
  function selectOf(id,opts,first,val,cb){
    var s=el('select');s.id=id;
    var o0=el('option','',first);o0.value='';s.appendChild(o0);
    opts.forEach(function(o){var op=el('option','',o);op.value=o;s.appendChild(op)});
    s.value=val||'';
    s.addEventListener('change',function(){cb(s.value)});
    return s;
  }
  function textIn(id,val,ph,cb){
    var inp=el('input');inp.type='text';inp.id=id;inp.value=val;if(ph)inp.placeholder=ph;
    inp.addEventListener('input',function(){cb(inp.value)});return inp;
  }
  function renderCompare(){
    renderSource($('srcBox'));
    var box=$('clBox');box.textContent='';
    claims().forEach(function(x,k){
      var w=W(x.id),c=el('div','cl');
      c.appendChild(el('span','num','Claim '+(k+1)));
      c.appendChild(el('p','quote',x.t));
      var l1=el('label','fl','Result');l1.setAttribute('for','r_'+x.id);c.appendChild(l1);
      c.appendChild(selectOf('r_'+x.id,LABELS,'Choose a result',w.label,function(v){w.label=v;updateCount()}));
      c.appendChild(el('span','fl','Where did you find it?'));
      var locs=[];doc(lane().cur).sections.forEach(function(s){s.items.forEach(function(it){locs.push('Clause '+it[0])})});
      locs.push('Not in the source');
      var lb=el('div');chipsIn(lb,locs,w.loc,function(v){w.loc=v;updateCount()});c.appendChild(lb);
      c.appendChild(el('span','fl','What does the source say?'));
      var sb=el('div');chipsIn(sb,['Same as the claim','Different from the claim','The source is silent'],w.say,function(v){w.say=v;updateCount()});c.appendChild(sb);
      box.appendChild(c);
    });
    updateCount();
  }

  /* ---------- step 3: correct or escalate ---------- */
  function renderDecide(){
    var box=$('dcBox');box.textContent='';
    claims().forEach(function(x,k){
      var w=W(x.id),c=el('div','cl');
      c.appendChild(el('span','num','Claim '+(k+1)));
      c.appendChild(el('p','quote',x.t));
      c.appendChild(el('span','st','Your result: '+(w.label||'none')));
      c.appendChild(el('span','fl','Stakes'));
      var kb=el('div');chipsIn(kb,STAKES,w.stakes,function(v){w.stakes=v;$('gate9').textContent=''});c.appendChild(kb);
      c.appendChild(el('span','fl','Action'));
      var ab=el('div');chipsIn(ab,ACTIONS,w.action,function(v){w.action=v;$('gate9').textContent=''});c.appendChild(ab);
      if(w.label==='Correct'){
        c.appendChild(el('p','done-note','No correction needed for a correct claim.'));
      }else{
        var hint=(w.label==='Not in the source'||w.label==='Outside scope')
          ?'The source is silent here. Write who to ask. Do not guess.'
          :'Write the fixed sentence using the words of the source.';
        var l3=el('label','fl','Fix, or who to ask (optional)');l3.setAttribute('for','f_'+x.id);c.appendChild(l3);
        c.appendChild(textIn('f_'+x.id,w.fix,hint,function(v){w.fix=v;$('gate9').textContent=''}));
      }
      box.appendChild(c);
    });
    $('repeat').value=S.repeat;
  }
  $('repeat').addEventListener('input',function(){S.repeat=this.value;$('gate9').textContent=''});
  [].forEach.call(document.querySelectorAll('#repChips button'),function(b){
    b.addEventListener('click',function(){
      $('repeat').value=b.textContent;S.repeat=b.textContent;$('gate9').textContent='';
      [].forEach.call(b.parentNode.children,function(c){c.setAttribute('aria-pressed',c===b?'true':'false')});
    });
  });
  [].forEach.call(document.querySelectorAll('.chs.one'),function(g){
    [].forEach.call(g.children,function(b){
      b.setAttribute('aria-pressed','false');
      b.addEventListener('click',function(){
        [].forEach.call(g.children,function(c){c.setAttribute('aria-pressed',c===b?'true':'false')});
      });
    });
  });

  /* ---------- check your work ---------- */
  function renderKey(){
    if(!S.checked){$('keyBox').textContent='';$('keyBtn').disabled=false;return}
    buildKey();
  }
  function buildKey(){
    var box=$('keyBox');box.textContent='';
    var d=doc(lane().cur),match=0;
    box.appendChild(el('h3','','Source card'));
    var card=el('div','card'),dl=el('dl','rows');
    [['Issuer',d.issuer,S.card.issuer],['Version',d.version,S.card.version],['Date',d.date,S.card.date],['Scope',d.scope,S.card.scope]].forEach(function(r){
      dl.appendChild(el('dt','',r[0]));
      dl.appendChild(el('dd','','Expected: '+r[1]+(r[2]?'   You wrote: '+r[2]:'   You wrote: nothing')));
    });
    card.appendChild(dl);box.appendChild(card);
    box.appendChild(el('h3','','Claims'));
    var tw=el('div','tw'),tb=el('table','key');
    var thead=el('thead'),tr=el('tr');
    ['Claim','Your result','Expected result','Location and why'].forEach(function(h){var th=el('th','',h);th.scope='col';tr.appendChild(th)});
    thead.appendChild(tr);tb.appendChild(thead);
    var body=el('tbody');
    claims().forEach(function(x){
      var w=W(x.id),r=el('tr'),ok=w.label===x.label;if(ok)match++;
      r.appendChild(el('td','',x.t));
      var c2=el('td');c2.appendChild(el('span','chip2 '+(ok?'ok':'no'),(ok?'Matches: ':'Different: ')+(w.label||'none')));
      var c3=el('td');c3.appendChild(el('span','chip2 ok',x.label));
      r.appendChild(c2);r.appendChild(c3);
      r.appendChild(el('td','','Location: '+(x.loc==='none'?'none':x.loc)+'. '+x.why));
      body.appendChild(r);
    });
    tb.appendChild(body);tw.appendChild(tb);
    box.appendChild(el('p','sumline',match+' of '+claims().length+' claims have the expected result.'));
    box.appendChild(tw);
    box.appendChild(el('p','muted','A different result is not a failure. Read the reason. Then check: did you use the current version, and did you find an exact location? When the source is silent, the right action is to ask.'));
    $('keyBtn').disabled=true;
  }
  $('keyBtn').addEventListener('click',function(){S.checked=true;buildKey()});

  /* ---------- filed record ---------- */
  function evStatus(){
    var m=claims();
    return [
      ['Source card',S.srcLocked],
      ['Claim record',m.every(c1)],
      ['Corrections or escalations',m.every(c2)],
      ['Repeat note',!!S.repeat.trim()]
    ];
  }
  function renderEvidence(){
    var st=$('evStatus');st.textContent='';
    evStatus().forEach(function(p){
      var d=el('div');d.appendChild(el('b',p[1]?'y':'n',p[1]?'Done':'Not done'));d.appendChild(el('span','',p[0]));st.appendChild(d);
    });
    var box=$('evBox');box.textContent='';
    var blank=!S.srcLocked&&!claims().some(c1);
    box.appendChild(el('p','',blank?'Lane: ______________________':'Lane: '+lane().name));
    box.appendChild(el('p','','Name or batch code: ______________________'));
    box.appendChild(el('p','','Date: ____________'));
    if(blank)box.appendChild(el('p','muted noprint','You have no work on this page yet. You can print this blank sheet and fill it in by hand.'));
    box.appendChild(el('h3','','A. Source card'));
    var d=doc(lane().cur);
    var card=el('div','card'),dl=el('dl','rows');
    [['Document',blank?'______________________':d.title],['Issuer',blank?'______________________':S.card.issuer],['Version',blank?'__________':S.card.version],['Date',blank?'__________':S.card.date],['Scope',blank?'______________________________':S.card.scope]].forEach(function(r){
      dl.appendChild(el('dt','',r[0]));dl.appendChild(el('dd','',r[1]));
    });
    card.appendChild(dl);box.appendChild(card);
    box.appendChild(el('h3','','B. Claim record and C. Corrections or escalations'));
    var tw=el('div','tw'),tb=el('table','evt');
    var thead=el('thead'),tr=el('tr');
    var HD=['No.','Claim','Result','Location','What the source says','Stakes','Action','Correction, or who to ask'];
    HD.forEach(function(h){var th=el('th','',h);th.scope='col';tr.appendChild(th)});
    thead.appendChild(tr);tb.appendChild(thead);
    var body=el('tbody');
    if(blank){
      for(var r=0;r<8;r++){var t2=el('tr','blank');for(var c=0;c<8;c++){t2.appendChild(el('td','',c===0?String(r+1):''))}body.appendChild(t2)}
    }else{
      claims().forEach(function(x,k){
        var w=W(x.id),t3=el('tr');
        [String(k+1),x.t,w.label,w.loc,w.say,w.stakes,w.action,w.label==='Correct'?'None needed':(w.fix||'See action')].forEach(function(v,ci){
          var td=el('td','',v);td.setAttribute('data-label',HD[ci]);t3.appendChild(td);
        });
        body.appendChild(t3);
      });
    }
    tb.appendChild(body);tw.appendChild(tb);box.appendChild(tw);
    box.appendChild(el('h3','','D. Repeat note'));
    box.appendChild(el('p','',blank?'______________________________________________________________':(S.repeat||'(not written)')));
    box.appendChild(el('p','muted','All documents and sources in this lab are fictional. An AI reply is never a source.'));
  }
  function evText(){
    var d=doc(lane().cur);
    var t=['Verify Against the Real Source (AAI-E-MC3-S01-LAB02)','PC 1.1 to 1.5, PC 2.1 to 2.5','Lane: '+lane().name,'','A. Source card',
      'Document: '+d.title,'Issuer: '+S.card.issuer,'Version: '+S.card.version,'Date: '+S.card.date,'Scope: '+S.card.scope,'','B and C. Claim record, corrections and escalations'];
    claims().forEach(function(x,k){
      var w=W(x.id);
      t.push((k+1)+'. Claim: '+x.t,'   Result: '+w.label+' | Location: '+w.loc+' | Stakes: '+w.stakes,'   What the source says: '+w.say,'   Action: '+w.action,'   Correction, or who to ask: '+(w.label==='Correct'?'None needed':(w.fix||'See action')));
    });
    t.push('','D. Repeat note',S.repeat);
    return t.join('\n');
  }
  $('printBtn').addEventListener('click',function(){window.print()});
  $('copyBtn').addEventListener('click',function(){
    var txt=evText(),msg=$('copyMsg');
    function done(){msg.textContent='Copied. Paste it into a document or message.'}
    function fallback(){
      var ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';
      document.body.appendChild(ta);ta.select();
      try{document.execCommand('copy');done()}catch(e){msg.textContent='Copy did not work. Use Print instead.'}
      document.body.removeChild(ta);
    }
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done,fallback)}else{fallback()}
  });

  var h=parseInt((location.hash||'').replace('#',''),10);
  show(isNaN(h)||h>7?0:h-1,false);
})();
