/* Runs in about:preferences, without browser-window globals. */
(function settings(){
  window.__satSettings?.stop();
  const doc=window.document,html='http://www.w3.org/1999/xhtml';
  const {PrivateBrowsingUtils}=ChromeUtils.importESModule('resource://gre/modules/PrivateBrowsingUtils.sys.mjs');
  const privateWindow=PrivateBrowsingUtils.isContentWindowPrivate(window);
  let panel=null,refreshPanel=()=>{},stopped=false,icons=null,message=null;
  const nativeRows=new Map(),pendingUndo=new Set();
  const el=(tag,text)=>{const e=doc.createElementNS(html,tag);if(text)e.textContent=text;return e;};
  const style=el('style');style.id='sat-settings-style';
  style.textContent=`
    [mod-id="zen-site-appearance-toggle"] .sineItemPreferenceDialog {
      width:min(720px,calc(100vw - 32px))!important;min-width:0!important;
      max-width:calc(100vw - 32px)!important;max-height:calc(100vh - 32px)!important;
      overflow-y:auto;padding:18px!important;
    }
    [mod-id="zen-site-appearance-toggle"] .sineItemPreferenceDialogTopBar {flex-wrap:wrap;}
    [mod-id="zen-site-appearance-toggle"] .sineItemPreferenceDialogContent {width:100%;min-width:0;max-width:none;}
    [mod-id="zen-site-appearance-toggle"] .sineItemPreferenceDialogContent>* {width:auto;padding:0;box-sizing:border-box;}
    [mod-id="zen-site-appearance-toggle"] .sineItemPreferenceLabel {white-space:normal;overflow-wrap:anywhere;min-width:0;}
    [mod-id="zen-site-appearance-toggle"] .sineItemPreferenceDialogContent hbox {min-width:0;gap:10px;}
    [mod-id="zen-site-appearance-toggle"] .sineItemPreferenceDialogContent menulist {flex:0 0 auto;min-width:170px;max-width:52%;margin-inline:0;}
    #sat-settings-panel {display:grid;grid-template-columns:minmax(0,1fr);gap:8px;overflow-wrap:anywhere;padding:0;font-size:14px;line-height:1.45;}
    #sat-settings-panel h3 {font-size:15px;margin:0 0 8px;}
    #sat-settings-panel p {margin:6px 0 0;unicode-bidi:plaintext;}
    #sat-settings-panel .sat-section {display:block;margin:0;padding-bottom:10px;border-bottom:1px solid color-mix(in srgb,currentColor 18%,transparent);}
    #sat-settings-panel .sat-choice {display:grid;grid-template-columns:minmax(0,1fr) 210px;align-items:center;gap:12px;}
    #sat-settings-panel select,#sat-settings-panel input {box-sizing:border-box;min-width:0;width:100%;margin:0;padding:6px 10px;}
    #sat-settings-panel details {border:1px solid color-mix(in srgb,currentColor 18%,transparent);border-radius:6px;padding:10px 12px;}
    #sat-settings-panel summary {font-weight:600;cursor:pointer;}
    #sat-settings-panel details[open]>summary {margin-bottom:10px;}
    #sat-settings-panel .sat-record {display:grid;grid-template-columns:minmax(0,1fr) 180px;align-items:center;gap:10px;padding:5px 0;}
    #sat-settings-panel .sat-record-label {overflow-wrap:anywhere;}
    #sat-settings-panel .sat-muted {opacity:.75;font-size:13px;}
    #sat-settings-panel hbox {margin:0 0 7px;}
    #sat-settings-panel button {margin-inline:0;}
    #sat-settings-message:empty {display:none;}
    #sat-settings-panel .sat-icon-row {display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;}
    #sat-settings-panel .sat-icon-choices {display:flex;gap:8px;}
    #sat-settings-panel .sat-icon-choice {display:grid;place-items:center;box-sizing:border-box;width:38px;height:38px;min-width:0;margin:0;padding:0;border:1px solid color-mix(in srgb,currentColor 20%,transparent);border-radius:8px;background:color-mix(in srgb,currentColor 5%,transparent);color:inherit;cursor:pointer;}
    #sat-settings-panel .sat-icon-choice:hover {background:color-mix(in srgb,currentColor 12%,transparent);}
    #sat-settings-panel .sat-icon-choice[aria-checked="true"] {border-color:#0066d4;background:#0066d4;}
    @media (forced-colors: active) {
      #sat-settings-panel .sat-icon-choice[aria-checked="true"] {border:3px solid Highlight;}
    }
    #sat-settings-panel .sat-icon-choice:focus-visible {outline:2px solid currentColor;outline-offset:2px;}
    #sat-settings-panel .sat-icon-choice:disabled {cursor:default;opacity:.6;}
    #sat-settings-panel .sat-icon-choice img {width:16px;height:16px;-moz-context-properties:fill,fill-opacity;fill:currentColor;fill-opacity:1;}
    #sat-settings-panel .sat-icon-choice[aria-checked="true"] img {fill:white!important;fill-opacity:1!important;}
    @media(max-width:600px) {
      #sat-settings-panel .sat-choice,#sat-settings-panel .sat-record {grid-template-columns:minmax(0,1fr);gap:4px;}
      [mod-id="zen-site-appearance-toggle"] .sineItemPreferenceDialogContent hbox {flex-wrap:wrap;}
      [mod-id="zen-site-appearance-toggle"] .sineItemPreferenceDialogContent menulist {max-width:100%;}
    }
  `;
  doc.head.appendChild(style);
  // Only the shape changes. Preview each shape in its saved style, including
  // individual overrides from older versions, just as the toolbar does.
  const intPref=key=>{try{return Services.prefs.getIntPref(SAT_PREFIX+key,0);}catch{return 0;}};
  function iconSrc(name){
    const override=intPref('override.'+name);
    if(override===2||(override!==1&&intPref('iconset')===1)){
      return 'chrome://browser/skin/zen-icons/'+(name==='sun'?'face-sun':'sparkles')+'.svg';
    }
    return 'chrome://sine/content/zen-site-appearance-toggle/sine/JS/icons/'+name+'.svg';
  }
  // The toolbar's icon colour, read from the browser window: this mod's button when
  // it is on a toolbar, else any toolbar button. Null when there is none to read.
  function toolbarInk(){
    try{
      const win=Services.wm?.getMostRecentWindow('navigator:browser'),d=win?.document;if(!d)return null;
      const icon=d.getElementById('zen-colorscheme-toggle')?.querySelector('.toolbarbutton-icon')||d.querySelector('#nav-bar .toolbarbutton-1 .toolbarbutton-icon');
      if(!icon)return null;const cs=win.getComputedStyle(icon);return {fill:cs.fill,fillOpacity:cs.fillOpacity};
    }catch{return null;}
  }
  function paintIcons(){
    if(!icons?.isConnected||stopped)return;const ink=toolbarInk();
    for(const img of icons.querySelectorAll('.sat-icon-choice img')){img.style.fill=ink?.fill??'';img.style.fillOpacity=ink?.fillOpacity??'';}
  }
  function workspaceLabel(id){
    try{return Services.wm?.getMostRecentWindow('navigator:browser')?.gZenWorkspaces?.getWorkspaceFromId(id)?.name||'Saved workspace ('+id+')';}
    catch{return 'Saved workspace ('+id+')';}
  }
  function guard(action){return (...args)=>{if(stopped||privateWindow)return;try{action(...args)?.catch?.(e=>{if(!stopped)message.textContent=e.message;});}catch(e){message.textContent=e.message;}};}
  function setupRuntime(){
    for(const browser of Services.wm?.getEnumerator('navigator:browser')||[]){
      if(PrivateBrowsingUtils.isWindowPrivate(browser))continue;
      const setup=browser.__zenSiteAppearanceToggle?.siteSetup;
      if(typeof setup?.records==='function'&&typeof setup?.undo==='function')return setup;
    }
    return null;
  }
  function organiseNative(){
    if(!panel?.isConnected)return;
    const host=panel.parentElement;
    for(const row of [...host.children]){
      if(row===panel||nativeRows.has(row))continue;
      const controls=[...row.querySelectorAll('menulist,checkbox,input,select,button')];
      nativeRows.set(row,{host,hidden:row.hidden,controls:controls.map(control=>({control,disabled:control.disabled,attribute:control.getAttribute('disabled')}))});
      // Every setting lives in this panel now. A native row (Sine's own text, or
      // an icon menu from a release before 1.3.8 still cached) stays hidden.
      row.hidden=true;
      if(privateWindow){
        for(const control of controls){control.disabled=true;control.setAttribute('disabled','true');}
        row.addEventListener('click',blockPrivate,true);row.addEventListener('command',blockPrivate,true);
      }
    }
  }
  function blockPrivate(event){event.preventDefault();event.stopImmediatePropagation();}
  function mount(){
    if(stopped)return;
    if(panel?.isConnected){organiseNative();return;}
    const host=doc.querySelector('[mod-id="zen-site-appearance-toggle"] .sineItemPreferenceDialogContent');if(!host)return;
    panel=el('section');panel.id='sat-settings-panel';
    const section=(title,id)=>{const s=el('section');s.className='sat-section';if(id)s.id=id;s.appendChild(el('h3',title));panel.appendChild(s);return s;};
    function select(parent,id,label,options){
      const row=el('label',label),input=el('select');row.className='sat-choice';input.id=id;
      for(const [value,text]of options){const o=el('option',text);o.value=value;input.appendChild(o);}
      row.appendChild(input);parent.appendChild(row);return input;
    }
    const defaultSection=section('Browser Default');
    const defaults=select(defaultSection,'sat-browser-default','Appearance Without a Saved Choice',[[2,'System'],[1,'Light'],[0,'Dark']]);
    defaultSection.appendChild(el('p','Changes Zen’s Website Appearance setting. System follows your computer.'));
    const remember=section('Remember Website Choices');
    const hasWorkspaces=Services.appinfo?.name?.toLowerCase().includes('zen');
    const scope=select(remember,'sat-scope','Remember Choices',hasWorkspaces?[['workspace-site','Within Each Workspace'],['site','Across All Workspaces']]:[['site','For Each Website']]);
    remember.appendChild(el('p','Choose separately in each workspace or share one choice per site. Switching back restores your earlier list.'));
    const savedSection=section('Saved Appearance Choices'),saved=el('div');saved.id='sat-saved-choices';savedSection.appendChild(saved);
    icons=section('Light Mode Icon','sat-toolbar-icons');
    const iconLabel=icons.querySelector('h3'),iconRow=el('div'),picker=el('div');
    iconLabel.id='sat-icon-label';iconRow.className='sat-icon-row';
    picker.id='sat-icon-light';picker.className='sat-icon-choices';
    picker.setAttribute('role','radiogroup');picker.setAttribute('aria-labelledby',iconLabel.id);
    for(const [name,title]of [['sparkle','Sparkle'],['sun','Sun']]){
      const button=el('button'),img=el('img');
      button.type='button';button.className='sat-icon-choice';button.dataset.satIcon=name;
      button.setAttribute('role','radio');button.setAttribute('aria-label',title);button.title=title;
      img.alt='';button.appendChild(img);
      button.addEventListener('click',guard(()=>Services.prefs.setIntPref(SAT_PREFIX+'lighticon',name==='sun'?1:0)));
      picker.appendChild(button);
    }
    picker.addEventListener('keydown',event=>{
      if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
      if(!['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(event.key))return;
      event.preventDefault();
      const next=event.target.nextElementSibling||picker.firstElementChild;
      next.focus();next.click();
    });
    const description=el('div');description.append(iconLabel,el('p','Dark pages use the moon.'));
    iconRow.append(description,picker);icons.appendChild(iconRow);
    const advanced=el('details');advanced.id='sat-advanced-settings';advanced.appendChild(el('summary','Site Grouping'));panel.appendChild(advanced);
    advanced.appendChild(el('p','Give shop.example.com its own choice or let it share another site’s choice. Rules apply in every workspace.'));
    const row=el('label','Host Name'),hostname=el('input');row.className='sat-choice';hostname.id='sat-group-host';hostname.type='text';hostname.placeholder='shop.example.com';row.appendChild(hostname);advanced.appendChild(row);
    const groups=select(advanced,'sat-group-target','Share Choice With',[['automatic','Automatic'],['independent','Nobody (Keep It Separate)']]);
    const preview=el('p');preview.id='sat-group-preview';advanced.appendChild(preview);
    const button=el('button','Apply grouping');button.type='button';button.id='sat-group-apply';advanced.appendChild(button);
    const existing=el('ul');existing.id='sat-saved-groups';advanced.appendChild(existing);
    const websiteSetup=el('details');websiteSetup.id='sat-website-setup';websiteSetup.appendChild(el('summary','Website Setup for Google and Gemini'));
    const setupRecords=el('div');websiteSetup.appendChild(setupRecords);panel.appendChild(websiteSetup);
    message=el('p');message.id='sat-settings-message';message.setAttribute('role','status');panel.appendChild(message);
    const label=v=>({dark:'Dark',light:'Light',system:'System',inherit:'the browser default'})[v||'inherit'];
    function previewChoice(){
      try{
        if(!hostname.value.trim()){preview.textContent='Enter a hostname to preview its group and saved appearance.';return;}
        const s=satRead(),target=groups.value==='automatic'?null:groups.value==='independent'?'host:'+new URL('https://'+hostname.value.trim()).hostname:groups.value;
        const next=AppearancePolicy.setGrouping(s,hostname.value.trim(),target);
        const site=AppearancePolicy.recogniseSite('https://'+hostname.value.trim(),{baseDomain:h=>Services.eTLD.getBaseDomainFromHost(h),userRules:next.groups});
        const detail=scope.value==='site'?'Shared choice: '+label(s.sites[site.key]):
          Object.entries(s.workspaceSites).filter(([,choices])=>choices[site.key]).map(([id,choices])=>workspaceLabel(id)+': '+label(choices[site.key])).join('; ')||'No workspace has a saved choice. The browser default applies';
        preview.textContent=`Group: ${site.label}. ${detail}. Earlier choices are retained. Non-default ports keep separate choices.`;
      }catch(e){preview.textContent='';message.textContent=e.message;}
    }
    function editGrouping(){message.textContent='';previewChoice();}
    function record(context,title,value,inactive=false){
      const row=el('div');row.className='sat-record';row.dataset.satScope=context.scope;
      if(context.siteKey)row.dataset.satSite=context.siteKey;if(context.workspaceId)row.dataset.satWorkspace=context.workspaceId;
      const text=el('span',title);text.className='sat-record-label';row.appendChild(text);
      if(inactive){
        const remove=el('button','Remove legacy choice');remove.type='button';remove.disabled=privateWindow;
        remove.addEventListener('click',guard(()=>{satWrite(AppearancePolicy.setChoice(satRead(),context,'inherit'));}));row.appendChild(remove);
      }else{
        const input=el('select');input.setAttribute('aria-label',title+' appearance');input.disabled=privateWindow;
        for(const [key,text]of [['inherit','Use Browser Default'],['light','Light'],['dark','Dark'],['system','System']]){const o=el('option',text);o.value=key;input.appendChild(o);}
        input.value=value;input.addEventListener('change',guard(()=>satWrite(AppearancePolicy.setChoice(satRead(),context,input.value))));row.appendChild(input);
      }
      saved.appendChild(row);
    }
    refreshPanel=()=>{
      if(!panel?.isConnected||stopped)return;
      const nativeDefault=Services.prefs.getIntPref(SAT_PREF,2);
      defaults.value=String(nativeDefault===0||nativeDefault===1?nativeDefault:2);
      const nativeScope=Services.prefs.getStringPref(SAT_PREFIX+'scope','workspace-site');
      scope.value=hasWorkspaces&&nativeScope!=='site'?'workspace-site':'site';
      const chosen=intPref('lighticon')===1?'sun':'sparkle';
      for(const button of picker.children){
        const name=button.dataset.satIcon,on=name===chosen,src=iconSrc(name);
        if(button.firstElementChild.getAttribute('src')!==src)button.firstElementChild.src=src;
        button.setAttribute('aria-checked',String(on));button.tabIndex=on?0:-1;
      }
      paintIcons();
      try{
        const s=satRead(),selected=groups.value;
        const keys=new Set([...Object.keys(s.sites),...Object.values(s.groups),...Object.values(s.workspaceSites).flatMap(Object.keys)]);
        while(groups.options.length>2)groups.remove(2);
        for(const key of [...keys].sort()){const o=el('option',key.replace(/^[^:]+:/,''));o.value=key;groups.appendChild(o);}
        groups.value=[...groups.options].some(o=>o.value===selected)?selected:'automatic';
        existing.replaceChildren();
        for(const [host,key]of Object.entries(s.groups)){const li=el('li'),edit=el('button',host+' → '+key.replace(/^[^:]+:/,''));edit.type='button';edit.disabled=privateWindow;edit.addEventListener('click',()=>{hostname.value=host;groups.value=key;editGrouping();hostname.focus();});li.appendChild(edit);existing.appendChild(li);}
        const focused=saved.contains(doc.activeElement)?doc.activeElement.closest('.sat-record'):null;
        const index=focused?[...saved.children].indexOf(focused):-1;
        saved.replaceChildren();
        for(const [siteKey,value]of Object.entries(s.sites))record({scope:'site',siteKey},siteKey.replace(/^[^:]+:/,'')+' · Shared across workspaces'+(scope.value==='site'?'':' (inactive in this mode)'),value);
        for(const [workspaceId,choices]of Object.entries(s.workspaceSites))for(const [siteKey,value]of Object.entries(choices))record({scope:'workspace-site',workspaceId,siteKey},workspaceLabel(workspaceId)+' · '+siteKey.replace(/^[^:]+:/,'')+(scope.value==='workspace-site'?'':' (inactive in this mode)'),value);
        for(const [workspaceId,value]of Object.entries(s.workspaces))record({scope:'workspace',workspaceId},workspaceLabel(workspaceId)+' · '+label(value)+' · Legacy whole-workspace choice (inactive)',value,true);
        if(!saved.childElementCount){const empty=el('p','No saved choices yet. Click the button on a website to save one.');empty.className='sat-muted';saved.appendChild(empty);}
        if(focused){
          // Match the actual choice even if the list changed in another window.
          // After removal, use the next row, the previous one, or Remember Choices.
          const {satScope,satWorkspace,satSite}=focused.dataset,rows=[...saved.children];
          const row=rows.find(({dataset:d})=>d.satScope===satScope&&d.satWorkspace===satWorkspace&&d.satSite===satSite)
            ||rows[Math.min(index,rows.length-1)];
          (row?.querySelector('select,button')||scope).focus();
        }
        setupRecords.replaceChildren();
        const runtime=setupRuntime();
        if(!runtime)setupRecords.appendChild(el('p','Reopen a normal browser window to view and undo website setup.'));
        else{
          setupRecords.appendChild(el('p','Undo restores the site’s previous theme setting. Your toolbar choices stay saved.'));
          const records=runtime.records();
          if(!records.length)setupRecords.appendChild(el('p','No website settings have been changed by this mod.'));
          for(const item of records){
            const row=el('div');row.className='sat-record';const text=el('span',item.label);text.className='sat-record-label';row.appendChild(text);
            const undo=el('button','Undo website setup');undo.type='button';undo.disabled=privateWindow||pendingUndo.has(item.id);
            undo.addEventListener('click',guard(async()=>{
              if(pendingUndo.has(item.id))return;pendingUndo.add(item.id);undo.disabled=true;
              try{await runtime.undo(item.id);if(!stopped)message.textContent='Website setup undone.';}
              finally{pendingUndo.delete(item.id);if(!stopped)refreshPanel();}
            }));row.appendChild(undo);setupRecords.appendChild(row);
          }
        }
        previewChoice();
      }catch(e){message.textContent=e.message;}
    };
    defaults.addEventListener('change',guard(()=>Services.prefs.setIntPref(SAT_PREF,Number(defaults.value))));
    scope.addEventListener('change',guard(()=>Services.prefs.setStringPref(SAT_PREFIX+'scope',scope.value)));
    groups.addEventListener('change',editGrouping);hostname.addEventListener('input',editGrouping);
    button.addEventListener('click',guard(()=>{
      const current=satRead();let target=groups.value==='automatic'?null:groups.value;
      if(target==='independent')target='host:'+new URL('https://'+hostname.value.trim()).hostname;
      satWrite(AppearancePolicy.setGrouping(current,hostname.value.trim(),target));message.textContent='Grouping saved. Existing appearance choices have been retained.';
    }));
    host.prepend(panel);refreshPanel();organiseNative();
    if(privateWindow){
      for(const control of panel.querySelectorAll('input,select,button'))control.disabled=true;
      message.textContent='Change saved configuration from a normal window. Toolbar choices in private windows are temporary.';
    }
  }
  const observer=new MutationObserver(mount);observer.observe(doc.documentElement,{childList:true,subtree:true});
  const update=()=>refreshPanel();Services.prefs.addObserver(SAT_PREFIX,update);Services.prefs.addObserver(SAT_PREF,update);
  // The toolbar's colour follows Zen's theme; repaint when it may have changed.
  const themePrefs=['browser.theme.','ui.systemUsesDarkTheme','zen.theme.'],repaint=()=>setTimeout(paintIcons,300);
  const scheme=window.matchMedia?.('(prefers-color-scheme: dark)');scheme?.addEventListener?.('change',repaint);
  window.addEventListener('focus',repaint);for(const p of themePrefs)Services.prefs.addObserver(p,repaint);
  const api={stop(){
    if(stopped)return;stopped=true;observer.disconnect();
    Services.prefs.removeObserver(SAT_PREFIX,update);Services.prefs.removeObserver(SAT_PREF,update);window.removeEventListener('unload',api.stop);
    scheme?.removeEventListener?.('change',repaint);window.removeEventListener('focus',repaint);for(const p of themePrefs)Services.prefs.removeObserver(p,repaint);
    for(const [row,snapshot]of nativeRows){
      row.removeEventListener('click',blockPrivate,true);row.removeEventListener('command',blockPrivate,true);
      for(const {control,disabled,attribute}of snapshot.controls){control.disabled=disabled;if(attribute===null)control.removeAttribute('disabled');else control.setAttribute('disabled',attribute);}
      if(row.isConnected&&snapshot.host.isConnected){row.hidden=snapshot.hidden;snapshot.host.appendChild(row);}
    }
    nativeRows.clear();panel?.remove();style.remove();if(window.__satSettings===api)delete window.__satSettings;
  }};
  window.__satSettings=api;window.addEventListener('unload',api.stop,{once:true});window.addUnloadListener?.(api.stop);mount();
})();
