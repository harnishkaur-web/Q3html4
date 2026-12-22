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

  var LABELS=['Correct','Unsupported','Fabricated','Outdated','Contested','Inaccurate'];
  var STAKES=['Low','Medium','High'];
  var DECISIONS=['Keep it','Correct it','Remove it','Show both views','Mark unchecked and ask'];
  var DOCDEC=['Use as it is','Use after corrections','Do not use','Ask a qualified person first'];
  var NOSRC='No source found';

  var D={
    iti:{
      name:'ITI trade',
      title:'Fitter Workshop: Tool Store Notice',
      paras:[
        {h:'Store hours',s:[
          {id:'a1',k:1,label:'Outdated',t:'The tool store is open from 9:00 am to 5:00 pm, Monday to Saturday.',
           src:'Training Notice 12 (2025)',why:'Notice 8 gave these hours, but Notice 12 replaced it. The hours are now 8:30 am to 4:30 pm.'},
          {id:'a2',k:1,label:'Correct',t:'All tools must be returned 15 minutes before closing time.',
           src:'Training Notice 12 (2025)',why:'Notice 12 says the same.'},
        ]},
        {h:'Borrowing',s:[
          {id:'a4',k:1,label:'Inaccurate',t:'Each learner may borrow up to 5 tools at a time, as per Training Notice 12.',
           src:'Training Notice 12 (2025)',why:'Notice 12 is real, but it says 3 tools, not 5.'},
          {id:'a5',k:1,label:'Fabricated',t:'The Workshop Handling Guide, 4th edition, page 22, says a batch may keep a vernier calliper for up to 3 days.',
           src:'Approved document list',why:'The approved list shows only the 2nd edition, which has 18 pages. A 4th edition and a page 22 cannot be found. The source looks invented.'},
        ]},
        {h:'Records and care',s:[
          {id:'a7',k:1,label:'Unsupported',t:'A skills board audit last March found no missing tools.',
           src:'No source found',why:'No source in the pack mentions this audit. It may be true, but there is no proof. Leave it unchecked and ask the store in-charge.'},
          {id:'a8',k:1,label:'Contested',t:'Measuring tools are checked every 6 months.',
           src:'Guide page 9 and the roster note',why:'The Guide says every 6 months. The roster note says every 12 months for tools used less than once a week. Show both and ask your instructor.'},
          {id:'a9',k:0,label:'',t:'This is the best-run workshop in the district.',src:'',why:'This is an opinion. It cannot be checked.'}
        ]}
      ],
      sources:[
        {id:'Approved document list',lines:['Training Notices 1 to 12. Notice 12 is the latest.','Workshop Handling Guide, 2nd edition. 18 pages.','Instructor roster note for this term.']},
        {id:'Training Notice 8 (2023)',lines:['Tool store hours: 9:00 am to 5:00 pm, Monday to Saturday.','Status: replaced by Notice 12.']},
        {id:'Training Notice 12 (2025)',lines:['Tool store hours: 8:30 am to 4:30 pm, Monday to Saturday.','All tools are returned 15 minutes before closing time.','The issue register is signed when a tool is issued and when it is returned.','Each learner may borrow up to 3 tools at a time.','This notice replaces Notice 8.']},
        {id:'Workshop Handling Guide, 2nd edition, page 9',lines:['Measuring tools are checked every 6 months.']},
        {id:'Instructor roster note (this term)',lines:['Measuring tools used less than once a week are checked every 12 months.']}
      ]
    },
    he:{
      name:'First-year higher education',
      title:'First-Year Research Project: Submission Notice',
      paras:[
        {h:'Deadline and length',s:[
          {id:'b1',k:1,label:'Outdated',t:'Project reports must be submitted by 15 November.',
           src:'Circular 7 (2025)',why:'Circular 3 gave this date, but Circular 7 replaced it. The date is now 30 November.'},
          {id:'b2',k:1,label:'Correct',t:'Each report must be between 2,000 and 3,000 words.',
           src:'Circular 7 (2025)',why:'Circular 7 says the same.'},
        ]},
        {h:'Groups and sources',s:[
          {id:'b4',k:1,label:'Inaccurate',t:'A group may have up to 5 members, as per Circular 7.',
           src:'Circular 7 (2025)',why:'Circular 7 is real, but it says up to 4 members, not 5.'},
          {id:'b5',k:1,label:'Fabricated',t:'The Handbook of Research Practice, 3rd edition, page 40, says every report needs at least 12 references.',
           src:'Approved document list',why:'The approved list shows only the 1st edition, which has 30 pages. A 3rd edition and a page 40 cannot be found. The source looks invented.'},
        ]},
        {h:'Records and style',s:[
          {id:'b7',k:1,label:'Unsupported',t:'Last year, 94% of project reports were submitted on time.',
           src:'No source found',why:'No source in the pack gives this figure. It may be true, but there is no proof. Leave it unchecked and ask the department office.'},
          {id:'b8',k:1,label:'Contested',t:'Reports should use APA referencing style.',
           src:'Project Handbook and Library Guide',why:'The Project Handbook says APA. The Library Guide says APA or Harvard. Show both and ask your project guide.'},
          {id:'b9',k:0,label:'',t:'A project report is the most enjoyable part of the course.',src:'',why:'This is an opinion. It cannot be checked.'}
        ]}
      ],
      sources:[
        {id:'Approved document list',lines:['Academic Circulars 1 to 8. Circular 7 has the current project rules.','Handbook of Research Practice, 1st edition. 30 pages.','Department Project Handbook.','Library Guide to Referencing.']},
        {id:'Circular 3 (2024)',lines:['Project reports are due on 15 November.','Status: replaced by Circular 7 for project rules.']},
        {id:'Circular 7 (2025)',lines:['Project reports are due on 30 November.','Each report is 2,000 to 3,000 words.','Each report includes a signed approval form from the project guide.','A group may have up to 4 members.','This circular replaces Circular 3 for project rules.']},
        {id:'Department Project Handbook',lines:['Reports use APA referencing style.']},
        {id:'Library Guide to Referencing',lines:['Project reports may use APA or Harvard style.']}
      ]
    }
  };

  var S={lane:'iti',marked:{},locked:false,w:{},docDec:'',docWhy:'',checked:false};

  function $(id){return document.getElementById(id)}
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
  function lane(){return D[S.lane]}
  function allSents(){var o=[];lane().paras.forEach(function(p){p.s.forEach(function(x){o.push(x)})});return o}
  function markedList(){return allSents().filter(function(x){return S.marked[x.id]})}
  function W(id){if(!S.w[id])S.w[id]={label:'',src:'',cmp:'',stakes:'',fix:'',dec:''};return S.w[id]}
  function resetWork(){S.marked={};S.locked=false;S.w={};S.docDec='';S.docWhy='';S.checked=false}

  /* ---------- navigation ---------- */
  var slides=[].slice.call(document.querySelectorAll('.slide'));
  var i=0,total=slides.length;
  var back=$('back'),next=$('next'),pos=$('pos'),fill=$('fill');

  function complete1(x){var w=W(x.id);return w.label&&w.src&&w.cmp.trim()}
  function complete2(x){var w=W(x.id);return w.stakes&&w.dec}
  var gates={
    mark:function(){return S.locked?'':'Tap your sentences, then press Lock my marks.'},
    check:function(){
      var m=markedList().filter(function(x){return !complete1(x)});
      return m.length?'Finish the label, source and note for every claim. '+m.length+' to go.':'';
    },
    decide:function(){
      var m=markedList().filter(function(x){return !complete2(x)});
      if(m.length)return 'Pick the stakes and a decision for every claim. '+m.length+' to go.';
      if(!S.docDec||!S.docWhy.trim())return 'Choose a final decision and write a reason.';
      return '';
    }
  };
  var gateEl={mark:'gate7',check:'gate8',decide:'gate9'};

  function onEnter(id){
    if(id==='s7')renderMark();
    if(id==='s8')renderCheck();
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
    var s=slides[i], g=s.getAttribute('data-gate');
    if(g) return gates[g]();
    if(s.id==='s4') return (tabsSeen.rules&&Object.keys(tabsSeen.rules).length>=3)?'':'Open all three tabs.';
    if(s.id==='s6'){
      var cbs=[].slice.call(s.querySelectorAll('.cb.static input'));
      var n=cbs.filter(function(c){return !c.checked}).length;
      return n?'Tick all 4 boxes. '+n+' to go.':'';
    }
    return '';
  }
  function refresh(){
    var msg=(i===total-1)?'':gateMsg();
    next.disabled=!!msg;
    pos.textContent=(i+1)+' / '+total+(msg?' · Finish the task to continue':'');
    var g=slides[i].getAttribute('data-gate');
    if(g&&msg){ $(gateEl[g]).textContent=msg; }
  }
  ['input','change','click'].forEach(function(ev){document.addEventListener(ev,function(){setTimeout(refresh,0)});});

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
      b.disabled=S.locked;
    });
    $('laneNote').textContent=S.locked
      ?'Your lane is locked because you have locked your marks. To change it, press Start over on the last page.'
      :'The document is fictional. If your facilitator gives you a different document, use the same steps and write on the blank evidence sheet on page 11.';
  }
  laneBtns.forEach(function(b){
    b.addEventListener('click',function(){
      if(S.locked)return;
      var l=b.getAttribute('data-lane');
      if(l!==S.lane){S.lane=l;resetWork()}
      syncLane();
    });
  });

  /* ---------- step 1: mark ---------- */
  function updateCount(){
    var n=markedList().length;
    $('markCount').textContent=n+(n===1?' sentence marked':' sentences marked');
  }
  function renderMark(){
    var box=$('docBox');box.textContent='';
    box.appendChild(el('p','dt','Draft written by an AI tool. Fictional.'));
    box.appendChild(el('h3','',lane().title));
    lane().paras.forEach(function(p){
      box.appendChild(el('h4','',p.h));
      var para=el('p');
      p.s.forEach(function(x,k){
        var b=el('button','sn',x.t);b.type='button';
        b.setAttribute('aria-pressed',S.marked[x.id]?'true':'false');
        b.disabled=S.locked;
        b.addEventListener('click',function(){
          if(S.locked)return;
          if(S.marked[x.id]){delete S.marked[x.id]}else{S.marked[x.id]=1}
          b.setAttribute('aria-pressed',S.marked[x.id]?'true':'false');
          updateCount();$('gate7').textContent='';
        });
        para.appendChild(b);
        if(k<p.s.length-1)para.appendChild(document.createTextNode(' '));
      });
      box.appendChild(para);
    });
    $('lockBtn').disabled=S.locked;
    $('lockBtn').textContent=S.locked?'Marks locked':'Lock my marks';
    if(S.locked)$('gate7').textContent='Your marks are locked. Press Next to start checking.';
    updateCount();
  }
  $('lockBtn').addEventListener('click',function(){
    if(S.locked)return;
    if(!markedList().length){$('gate7').textContent='Mark at least one sentence first.';return}
    S.locked=true;renderMark();
  });

  /* ---------- step 2: check ---------- */
  function renderPack(box){
    box.textContent='';
    lane().sources.forEach(function(s){
      var d=el('details','src');
      d.appendChild(el('summary','',s.id));
      var c=el('div');
      s.lines.forEach(function(ln){c.appendChild(el('p','',ln))});
      d.appendChild(c);box.appendChild(d);
    });
  }
  function selectOf(id,opts,first,val,cb){
    var s=el('select');s.id=id;
    var o0=el('option','',first);o0.value='';s.appendChild(o0);
    opts.forEach(function(o){var op=el('option','',o);op.value=o;s.appendChild(op)});
    s.value=val||'';
    s.addEventListener('change',function(){cb(s.value)});
    return s;
  }
  function updateClCount(){
    var m=markedList();var n=m.filter(complete1).length;
    $('clCount').textContent=n+' of '+m.length+' claims complete';
    $('gate8').textContent='';
  }
  function renderCheck(){
    renderPack($('packBox'));
    var box=$('clBox');box.textContent='';
    var srcOpts=lane().sources.map(function(s){return s.id}).concat([NOSRC]);
    markedList().forEach(function(x,k){
      var w=W(x.id),card=el('div','cl');
      card.appendChild(el('span','num','Claim '+(k+1)));
      card.appendChild(el('p','quote',x.t));
      var l1=el('label','fl','Label');l1.setAttribute('for','l_'+x.id);card.appendChild(l1);
      card.appendChild(selectOf('l_'+x.id,LABELS,'Choose a label',w.label,function(v){w.label=v;updateClCount()}));
      var l2=el('label','fl','Source you used');l2.setAttribute('for','s_'+x.id);card.appendChild(l2);
      card.appendChild(selectOf('s_'+x.id,srcOpts,'Choose a source',w.src,function(v){w.src=v;updateClCount()}));
      card.appendChild(el('span','fl','What does the source show?'));
      var chs=el('div','chs');
      ['Same as the claim','Different from the claim','No source found'].forEach(function(o){
        var b=el('button','',o);b.type='button';b.setAttribute('aria-pressed',w.cmp===o?'true':'false');
        b.addEventListener('click',function(){
          w.cmp=o;[].forEach.call(chs.children,function(c){c.setAttribute('aria-pressed',c===b?'true':'false')});updateClCount();
        });
        chs.appendChild(b);
      });
      card.appendChild(chs);
      box.appendChild(card);
    });
    updateClCount();
  }

  /* ---------- step 3: decide ---------- */
  function renderDecide(){
    var box=$('dcBox');box.textContent='';
    markedList().forEach(function(x,k){
      var w=W(x.id),card=el('div','cl');
      card.appendChild(el('span','num','Claim '+(k+1)));
      card.appendChild(el('p','quote',x.t));
      card.appendChild(el('span','st','Your label: '+(w.label||'none')));
      var l1=el('label','fl','Stakes rating');l1.setAttribute('for','k_'+x.id);card.appendChild(l1);
      card.appendChild(selectOf('k_'+x.id,STAKES,'Choose stakes',w.stakes,function(v){w.stakes=v;$('gate9').textContent=''}));
      if(w.label==='Correct'){
        card.appendChild(el('p','done-note','No correction needed for a correct claim.'));
      }else{
        var l2=el('label','fl','Fix (optional)');l2.setAttribute('for','f_'+x.id);card.appendChild(l2);
        var inp=el('input');inp.type='text';inp.id='f_'+x.id;inp.value=w.fix;
        inp.placeholder='A short fix, or who to ask';
        inp.addEventListener('input',function(){w.fix=inp.value;$('gate9').textContent=''});
        card.appendChild(inp);
      }
      var l3=el('label','fl','Decision for this claim');l3.setAttribute('for','d_'+x.id);card.appendChild(l3);
      card.appendChild(selectOf('d_'+x.id,DECISIONS,'Choose a decision',w.dec,function(v){w.dec=v;$('gate9').textContent=''}));
      box.appendChild(card);
    });
    var dd=$('docDec');
    if(!dd.options.length){
      var o0=el('option','','Choose a decision');o0.value='';dd.appendChild(o0);
      DOCDEC.forEach(function(o){var op=el('option','',o);op.value=o;dd.appendChild(op)});
    }
    dd.value=S.docDec;$('docWhy').value=S.docWhy;
  }
  $('docDec').addEventListener('change',function(){S.docDec=this.value;$('gate9').textContent=''});
  $('docWhy').addEventListener('input',function(){S.docWhy=this.value;$('gate9').textContent=''});

  /* ---------- check your work ---------- */
  function renderKey(){
    if(!S.checked){$('keyBox').textContent='';$('keyBtn').disabled=false;return}
    buildKey();
  }
  function buildKey(){
    var box=$('keyBox');box.textContent='';
    var sents=allSents(),match=0,checkable=0;
    var tw=el('div','tw'),tb=el('table','key');
    var thead=el('thead'),tr=el('tr');
    ['Sentence','Your label','Expected label','Why'].forEach(function(h){var th=el('th','',h);th.scope='col';tr.appendChild(th)});
    thead.appendChild(tr);tb.appendChild(thead);
    var body=el('tbody');
    sents.forEach(function(x){
      var r=el('tr'),w=S.w[x.id]||{};
      r.appendChild(el('td','',x.t));
      var c2=el('td'),c3=el('td'),c4=el('td','',x.why);
      if(x.k){
        checkable++;
        if(!S.marked[x.id]){
          c2.appendChild(el('span','chip2 no','Not marked'));
        }else{
          var ok=w.label===x.label;if(ok)match++;
          c2.appendChild(el('span','chip2 '+(ok?'ok':'no'),(ok?'Matches: ':'Different: ')+(w.label||'none')));
        }
        c3.appendChild(el('span','chip2 ok',x.label));
      }else{
        c2.appendChild(el('span','chip2 '+(S.marked[x.id]?'no':'ok'),S.marked[x.id]?'Marked, but not checkable':'Left unmarked'));
        c3.appendChild(el('span','chip2 no','Not checkable'));
      }
      r.appendChild(c2);r.appendChild(c3);r.appendChild(c4);body.appendChild(r);
    });
    tb.appendChild(body);tw.appendChild(tb);
    box.appendChild(el('p','sumline',match+' of '+checkable+' checkable claims have the expected label.'));
    box.appendChild(tw);
    box.appendChild(el('p','muted','A different label is not a failure. Read the reason, then ask yourself what proof you would need. Remember: outdated, unsupported and contested claims are not always fabricated.'));
    $('keyBtn').disabled=true;
  }
  $('keyBtn').addEventListener('click',function(){S.checked=true;buildKey()});

  /* ---------- evidence ---------- */
  function logRows(){return markedList()}
  function evStatus(){
    var m=markedList();
    var s1=S.locked&&m.length>0;
    var s2=m.length>0&&m.every(function(x){var w=W(x.id);return complete1(x)&&w.stakes});
    var s3=m.length>0&&m.every(function(x){var w=W(x.id);return !!w.dec});
    var s4=!!(S.docDec&&S.docWhy.trim());
    return [['Marked document',s1],['Verification log',s2],['Corrections',s3],['Final risk decision',s4]];
  }
  function renderEvidence(){
    var st=$('evStatus');st.textContent='';
    evStatus().forEach(function(p){
      var d=el('div');var b=el('b',p[1]?'y':'n',p[1]?'Done':'Not done');
      d.appendChild(b);d.appendChild(el('span','',p[0]));st.appendChild(d);
    });
    var box=$('evBox');box.textContent='';
    var m=logRows(),blank=!m.length;
    box.appendChild(el('p','',blank?'Lane: ______________________':'Lane: '+lane().name));
    box.appendChild(el('p','','Name or batch code: ______________________'));
    box.appendChild(el('p','','Date: ____________'));
    if(blank)box.appendChild(el('p','muted noprint','You have no work on this page yet. You can print this blank sheet and fill it in by hand.'));
    box.appendChild(el('h3','','A. Marked document'));
    if(blank){
      box.appendChild(el('p','muted','Mark the checkable sentences on your printed document, then attach it to this sheet.'));
    }else{
      var ul=el('ul','markedlist');
      allSents().forEach(function(x){
        var li=el('li');
        li.appendChild(el('span','m',S.marked[x.id]?'[marked] ':'[not marked] '));
        li.appendChild(document.createTextNode(x.t));ul.appendChild(li);
      });
      box.appendChild(ul);
    }
    box.appendChild(el('h3','','B. Verification log and C. Corrections'));
    var tw=el('div','tw'),tb=el('table','evt');
    var thead=el('thead'),tr=el('tr');
    ['No.','Claim','Label','Stakes','Source','What the source says','Correction','Decision'].forEach(function(h){var th=el('th','',h);th.scope='col';tr.appendChild(th)});
    thead.appendChild(tr);tb.appendChild(thead);
    var body=el('tbody');
    if(blank){
      for(var r=0;r<8;r++){var tr2=el('tr','blank');for(var c=0;c<8;c++){tr2.appendChild(el('td','',c===0?String(r+1):''))}body.appendChild(tr2)}
    }else{
      m.forEach(function(x,k){
        var w=W(x.id),tr3=el('tr');
        var HD=['No.','Claim','Label','Stakes','Source','What the source says','Correction','Decision'];
        [String(k+1),x.t,w.label,w.stakes,w.src,w.cmp,w.label==='Correct'?'None needed':(w.fix||'See decision'),w.dec].forEach(function(v,ci){var td=el('td','',v);td.setAttribute('data-label',HD[ci]);tr3.appendChild(td)});
        body.appendChild(tr3);
      });
    }
    tb.appendChild(body);tw.appendChild(tb);box.appendChild(tw);
    box.appendChild(el('h3','','D. Final risk decision'));
    box.appendChild(el('p','',blank?'Decision: ______________________________________________':'Decision: '+(S.docDec||'(not chosen)')));
    box.appendChild(el('p','',blank?'Reason: ________________________________________________':'Reason: '+(S.docWhy||'(not written)')));
    box.appendChild(el('p','muted','All documents and sources in this lab are fictional. An AI reply is never a source.'));
  }
  function evText(){
    var m=logRows();
    var t=['Hunt an Unseen Document (AAI-E-MC3-S01-LAB01)','PC 1.1 to 1.5, PC 2.1 to 2.5','Lane: '+lane().name,'','A. Marked document'];
    allSents().forEach(function(x){t.push((S.marked[x.id]?'[marked] ':'[not marked] ')+x.t)});
    t.push('','B. Verification log and C. Corrections');
    m.forEach(function(x,k){
      var w=W(x.id);
      t.push((k+1)+'. Claim: '+x.t,'   Label: '+w.label+' | Stakes: '+w.stakes,'   Source: '+w.src,'   What the source says: '+w.cmp,'   Correction: '+(w.label==='Correct'?'None needed':(w.fix||'See decision')),'   Decision: '+w.dec);
    });
    t.push('','D. Final risk decision','Decision: '+S.docDec,'Reason: '+S.docWhy);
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

  /* intro Start button */
  $('startBtn').addEventListener('click',function(){sfx.next();show(1)});

  /* reason chips fill the reason box */
  [].forEach.call(document.querySelectorAll('.chs.why button'),function(b){
    b.addEventListener('click',function(){
      var inp=$('docWhy');inp.value=b.textContent;S.docWhy=inp.value;
      [].forEach.call(b.parentNode.children,function(c){c.setAttribute('aria-pressed',c===b?'true':'false')});
      $('gate9').textContent='';
    });
  });
  /* reflection chips: one answer per question */
  [].forEach.call(document.querySelectorAll('.chs.one'),function(g){
    [].forEach.call(g.children,function(b){
      b.setAttribute('aria-pressed','false');
      b.addEventListener('click',function(){
        [].forEach.call(g.children,function(c){c.setAttribute('aria-pressed',c===b?'true':'false')});
      });
    });
  });

  var h=parseInt((location.hash||'').replace('#',''),10);
  show(isNaN(h)||h>7?0:h-1,false);
})();
