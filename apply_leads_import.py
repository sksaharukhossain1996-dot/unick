import sys, pathlib

p = pathlib.Path('dashboard.html')
src = p.read_text(encoding='utf-8')
orig = len(src)

def rep(old, new, marker, label):
    global src
    if marker in src:
        print('already', label)
        return
    n = src.count(old)
    if n != 1:
        print('FAILED', label, 'matches =', n)
        sys.exit(1)
    src = src.replace(old, new)
    print('ok', label)

rep('<script src="dashboard-import.js?v=1"></script>',
    '<script src="dashboard-import.js?v=2"></script>',
    'dashboard-import.js?v=2', 'script version bump')

rep('<script src="1-owner-fees.js?v=1db9e10"></script>',
    '<script src="dashboard-import.js?v=2"></script><script src="1-owner-fees.js?v=1db9e10"></script>',
    'dashboard-import.js?v=2', 'script tag')

rep("let clLog=[],LG={},clSel='',clView='list',clS='',clSaving=false,clState='loading',CL=[],clSrc='all',clQ='',clC='',clW='',clE='',clPage=0;",
    "let clLog=[],LG={},clSel='',clView='list',clS='',clSaving=false,clState='loading',CL=[],clSrc='all',clQ='',clC='',clW='',clE='',clPage=0,clDocs=[],clImpBusy=false;",
    'clDocs=[],clImpBusy=false', 'state vars')

rep("const out=[];snap.docs.sort((a,b)=>a.id>b.id?1:-1).forEach(d=>{try{out.push(...JSON.parse(d.data().data))}catch(e){}});CL=out;clIndex();clState='ready';paint(document.getElementById('w-leads'))",
    "const out=[];clDocs=[];snap.docs.sort((a,b)=>a.id>b.id?1:-1).forEach(d=>{let rr=[];try{rr=JSON.parse(d.data().data)}catch(e){};out.push(...rr);clDocs.push({id:d.id,seq:d.data().seq,country:(rr[0]||[])[0]||d.data().country||''})});CL=out;clIndex();clState='ready';paint(document.getElementById('w-leads'))",
    'clDocs.push({id:d.id', 'chunk metadata')

rep(
    r"""${CLST.map(c=>`<option ${clS==c?'selected':''}>${c}</option>`).join('')}</select></div>`;""",
    r"""${CLST.map(c=>`<option ${clS==c?'selected':''}>${c}</option>`).join('')}</select><button type="button" onclick="clImportPick()" title="Add businesses to a country list from a JSON or CSV file">Import client list</button><input type="file" id="cl-file" accept=".json,.csv,text/csv,application/json" style="display:none" onchange="clImportRead(this)"></div>`;""",
    'Import client list</button>', 'filter bar button')

anchor = "function clPick(k){clSel=k;clView='list';paint(document.getElementById('w-leads'))}"
funcs = r"""// ---------- client list import: adds rows to clientLeadChunks only; website enquiries are never touched ----------
function clImportPick(){const el=document.getElementById('cl-file');if(!el)return;el.value='';el.click()}
function clImportRead(inp){const f=inp&&inp.files&&inp.files[0];if(!f)return;const rd=new FileReader();
 rd.onload=()=>{let parsed;try{parsed=CLIMP.parseImport(String(rd.result),f.name)}catch(e){alert('Nothing imported: '+e.message);return}clImportReview(parsed,f.name)};
 rd.onerror=()=>alert('Nothing imported: the file could not be read');rd.readAsText(f)}
function clImportReview(parsed,fname){if(MODE!=='demo'&&clState!=='ready'){alert('The client lists are still loading. Wait a moment and try again. Nothing was imported.');return}
 const v=CLIMP.validateRows(parsed.rows);
 if(!v.ok){alert('Nothing imported - fix these rows first:\n'+v.errors.slice(0,6).join('\n')+(v.errors.length>6?'\n(+'+(v.errors.length-6)+' more)':''));return}
 const countries=[...new Set(v.rows.map(r=>r[0]))];
 if(countries.length>1){alert('Nothing imported: one country per file please. This file has '+countries.join(', ')+'.');return}
 const d=CLIMP.dedupe(v.rows,CL);
 if(!d.fresh.length){alert('Nothing imported: all '+v.rows.length+' rows are already in the client lists.');return}
 const chunkId=CLIMP.nextChunkId(clDocs,countries[0]),seq=CLIMP.nextSeq(clDocs);
 const msg='Import into the '+countries[0]+' client list\n\nFile: '+(fname||'')+'\nRows in file: '+v.rows.length+'\nAlready in the list (skipped): '+d.dupes.length+'\nTo be added: '+d.fresh.length+'\nNew chunk: '+chunkId+' (seq '+seq+')\n\nFirst rows:\n'+d.fresh.slice(0,5).map(r=>'- '+r[1]+(r[3]?' ('+r[3]+')':'')).join('\n')+(d.fresh.length>5?'\n...':'')+'\n\nWrite now?';
 if(!confirm(msg))return;
 clImportCommit(d.fresh,chunkId,seq)}
async function clImportCommit(rows,chunkId,seq){if(clImpBusy)return;clImpBusy=true;const country=rows[0][0];
 const payload={seq:seq,updatedAt:new Date().toISOString(),country:country,n:rows.length,data:JSON.stringify(rows)};
 if(MODE==='demo'){rows.forEach(r=>CL.push(r));clIndex();clState='ready';clImpBusy=false;alert('Demo mode: '+rows.length+' rows added to this preview only. Nothing was saved.');paint(document.getElementById('w-leads'));return}
 if(CLIMP.dryRun()){clImpBusy=false;alert('Dry run: would write '+rows.length+' rows as chunk '+chunkId+' (seq '+seq+'). Nothing was saved.');return}
 try{await FB.setDoc(FB.doc(DB,'clientLeadChunks',chunkId),payload);clImpBusy=false;alert('Imported '+rows.length+' rows into the '+country+' client list as '+chunkId+'.')}
 catch(e){clImpBusy=false;alert('Import failed: '+((e&&(e.code||e.message))||e)+'\nNothing was written.')}}
"""
rep(anchor, funcs + anchor, 'function clImportPick()', 'import functions')

rep("seq=CLIMP.nextSeq(clDocs);", "seq=CLIMP.nextSeq(clDocs,countries[0]);", 'CLIMP.nextSeq(clDocs,countries[0])', 'seq per country')


PIN_OLD = """function pinUnlock(){
  const o=q('#pinlayer');if(o)o.remove();
  document.body.classList.remove('loginopen');
  run('home');
}"""

PIN_NEW = """function pinUnlock(){
  const o=q('#pinlayer');if(o)o.remove();
  document.body.classList.remove('loginopen');
  var hasUser=false;try{hasUser=!!(AUTH&&AUTH.currentUser)}catch(e){hasUser=false}
  if(!hasUser){
    try{localStorage.removeItem('unick-pin')}catch(e){}
    document.body.classList.add('loginopen');
    loginWin();
    var w=q('#w-login');
    if(w&&!w.querySelector('#login-note')){
      var n=document.createElement('div');
      n.id='login-note';
      n.textContent='Session expired - sign in once with your password.';
      n.style.cssText='margin:4px 0 0;font-size:12px;color:#8b1111;line-height:1.35';
      var box=w.querySelector('.fl');
      if(box)box.prepend(n);else w.appendChild(n);
    }
    return;
  }
  run('home');
}"""

if 'login-note' in src:
    print('already pin guard')
else:
    if src.count(PIN_OLD) != 1:
        print('FAILED pinUnlock matches =', src.count(PIN_OLD))
        sys.exit(1)
    src = src.replace(PIN_OLD, PIN_NEW)
    print('ok pin unlock guard')

p.write_text(src, encoding='utf-8')
print('length', orig, '->', len(src))
