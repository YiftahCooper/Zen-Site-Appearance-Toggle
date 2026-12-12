function startAppearanceToolbar(win){
  const ID='zen-colorscheme-toggle',doc=win.document;
  win.__zenSiteAppearanceToggle?.stop?.();
  let menu=null,menuMatches=null,controller,busy=false,alive=true;
  const favicons=startAppearanceFavicons(win),siteSetup=startSiteSetup(win);
  // Page sampling is event driven. A sample is taken when the selected
  // tab, its document, its URL or the requested appearance changes, with a few
  // settle samples while a new page finishes painting. While a sampled page
  // stays selected, a child watcher on <html>/<body> attributes and the
  // colour-scheme media query reports the website's own theme switches. A slow
  // fallback covers repaints that touch neither, only in an active visible window.
  const SETTLE_NEW_DOCUMENT=[300,1500,5000],SETTLE_NAVIGATION=[300,1500],SETTLE_SWITCH=[300],SETTLE_REQUEST=[300,1500],SETTLE_WATCH=[1500];
  const FALLBACK_MS=10000,LOADING_RECHECK_MS=1000;
  let pageSample=null,pagePending=null,pageAgain=false,pageTimer=null,pageSeen=null,pageWatch=null,loadingTimer=null;
  const pageDocuments=new WeakMap(),settleTimers=new Set();
  let windowActive=typeof Services==='undefined'||!Services.focus?true:Services.focus.activeWindow===win;
  function pageTarget(){
    const tab=win.gBrowser.selectedTab;
    if(!tab||!tab.isConnected||tab.closing||tab.hasAttribute('pending')||doc.hidden||typeof siteSetup.observeAppearance!=='function')return null;
    const browser=tab.linkedBrowser,href=browser?.currentURI?.spec;
    if(!/^https?:\/\//i.test(href||'')||browser.webProgress?.isLoadingDocument)return null;
    const document=browser.browsingContext?.currentWindowGlobal;
    return document?{tab,document,href,requestedDark:controller.effectiveDark()}:null;
  }
  const samePage=(a,b)=>!!a&&!!b&&a.tab===b.tab&&a.document===b.document&&a.href===b.href&&a.requestedDark===b.requestedDark;
  const sameDocument=(a,b)=>!!a&&!!b&&a.tab===b.tab&&a.document===b.document;
  function settle(delays){
    for(const ms of delays){
      const id=win.setTimeout(()=>{settleTimers.delete(id);samplePage(true);},ms);settleTimers.add(id);
    }
  }
  function clearSettle(){for(const id of settleTimers)win.clearTimeout(id);settleTimers.clear();}
  // Classify a change of the sampled page and schedule its settle samples.
  function notePage(target){
    const known=pageDocuments.get(target.tab);
    const fresh=!known||known.document!==target.document,navigated=!fresh&&known.href!==target.href,switched=pageSeen?.tab!==target.tab;
    if(fresh||navigated||switched){clearSettle();settle(fresh?SETTLE_NEW_DOCUMENT:navigated?SETTLE_NAVIGATION:SETTLE_SWITCH);}
    else if(pageSeen.requestedDark!==target.requestedDark)settle(SETTLE_REQUEST);
    pageDocuments.set(target.tab,{document:target.document,href:target.href});pageSeen=target;
  }
  function cancelWatch(){if(pageWatch){const watch=pageWatch;pageWatch=null;try{watch.cancel();}catch{}}}
  function armWatch(target){
    if(!alive||typeof siteSetup.watchAppearance!=='function'||sameDocument(pageWatch,target))return;
    cancelWatch();
    let watch;try{watch=siteSetup.watchAppearance(target.tab);}catch{return;}
    if(!watch?.promise)return;
    const entry={tab:target.tab,document:target.document,cancel:watch.cancel};pageWatch=entry;
    watch.promise.then(result=>{
      if(pageWatch!==entry)return;
      pageWatch=null;
      if(alive&&result?.changed){samplePage(true);settle(SETTLE_WATCH);}
    },()=>{if(pageWatch===entry)pageWatch=null;});
  }
  function visibleTheme(target=pageTarget()){
    return samePage(pageSample,target)?pageSample.theme:null;
  }
  function samplePage(force=false,target=pageTarget()){
    if(!alive||!controller||busy)return;
    if(!target){pageSample=null;return;}
    if(pagePending){if(force)pageAgain=true;return;}
    if(!force&&samePage(pageSample,target))return;
    pageAgain=false;
    const pending={target};pagePending=pending;
    Promise.resolve().then(()=>siteSetup.observeAppearance(target.tab)).then(sample=>{
      if(alive&&samePage(target,pageTarget())){
        pageSample={...target,theme:['light','dark'].includes(sample?.theme)?sample.theme:null};
        armWatch(target);
      }
    },()=>{
      if(alive&&samePage(target,pageTarget()))pageSample={...target,theme:null};
    }).finally(()=>{
      if(pagePending===pending)pagePending=null;
      if(!alive)return;
      if(pageAgain){pageAgain=false;samplePage(true);}
      refresh();
    });
  }
  function fallbackSample(){if(alive&&windowActive&&!doc.hidden)samplePage(true);}
  // Returning to a window takes one fresh sample; refresh then sees it pending.
  function activated(event){
    windowActive=event.type!=='deactivate';
    if(windowActive&&!doc.hidden){samplePage(true);refresh();}
  }
  function visibility(){if(!doc.hidden){samplePage(true);refresh();}}
  const googleTouched=new WeakMap();let googleTimer=null;
  const scopeNames={workspace:'this workspace',site:'this website','workspace-site':'this website in this workspace'};
  const canChoose=ctx=>!!ctx.siteKey&&(ctx.scope==='site'||!!ctx.workspaceId);
  const hasDraft=()=>typeof siteSetup.pendingGoogleDraft?.(win.gBrowser.selectedTab)==='string';
  // A setup failure belongs to the page that triggered it. A different tab
  // may already be selected by the time the website responds.
  let setupError=null;
  function reportSetupError(tab,ctx,error){
    if(!alive||tab!==win.gBrowser.selectedTab)return;
    const current=siteSetup.context(tab);
    if(!current||current.id!==ctx.id)return;
    // A Google repaint changes the address itself. A new search in the
    // same account is a different page and must not inherit the error.
    if(current.href!==ctx.href&&current.href!==error.satGoogleAttemptedHref)return;
    setupError={tab:new WeakRef(tab),href:current.href,message:error.message};
    win.__satError=error.message;
  }
  function clearStaleError(tab){
    if(!setupError||tab&&tab===setupError.tab.deref()&&tab.linkedBrowser?.currentURI?.spec===setupError.href)return;
    if(win.__satError===setupError.message)delete win.__satError;
    setupError=null;
  }
  function googleTarget(tab){
    if(!tab||tab!==win.gBrowser.selectedTab||!tab.isConnected||tab.closing||tab.hasAttribute('pending'))return null;
    const browser=tab.linkedBrowser;
    if(browser.webProgress?.isLoadingDocument||!browser.browsingContext?.currentWindowGlobal)return null;
    const ctx=siteSetup.context(tab);
    if(ctx?.service!=='google-search'||ctx.unsupportedAccount)return null;
    if(!['/','/search','/webhp','/imghp'].includes(new URL(ctx.href).pathname))return null;
    const stored=googleTouched.get(tab),previous=stored?.id===ctx.id?stored:null;
    if(!previous?.touched&&controller.choice()==='inherit')return null;
    return {ctx,previous,document:browser.browsingContext.currentWindowGlobal};
  }
  function beginGoogle(tab,ctx,dark,touched=false){
    const prior=googleTouched.get(tab),state=prior?.id===ctx.id?prior:{id:ctx.id,touched:false,observedWindowGlobal:null};
    state.dark=dark;state.touched||=touched;
    state.attemptWindowGlobal=tab.linkedBrowser.browsingContext?.currentWindowGlobal;state.attemptDark=dark;
    googleTouched.set(tab,state);return state;
  }
  function finishGoogle(tab,ctx,state,success,attemptedDocument=null){
    if(!alive||googleTouched.get(tab)!==state)return;
    const current=googleTarget(tab);
    if(current?.ctx.id!==ctx.id)return;
    if(success||attemptedDocument===current.document)state.attemptWindowGlobal=current.document;
    if(success){state.touched=true;state.observedWindowGlobal=current.document;}
  }
  async function repaintGoogle(tab,ctx,dark,touched=false){
    // Record the requested colour before loadURI can emit progress callbacks.
    // Final document identity closes the feedback loop after verified navigation.
    const state=ctx.service==='google-search'?beginGoogle(tab,ctx,dark,touched):null;
    try{await siteSetup.repaintGoogle(tab,dark);if(state)finishGoogle(tab,ctx,state,true);}
    catch(e){if(state)finishGoogle(tab,ctx,state,false,e.satGoogleAttemptedDocument);throw e;}
  }
  function needsGoogle(target,dark){
    const previous=target.previous;
    return (!previous||previous.dark!==dark||previous.observedWindowGlobal!==target.document)&&
      !(previous?.attemptWindowGlobal===target.document&&previous.attemptDark===dark);
  }
  function scheduleGoogle(){
    if(!alive||!controller||busy||googleTimer!==null)return;
    const target=googleTarget(win.gBrowser.selectedTab);
    if(!target||!needsGoogle(target,controller.effectiveDark()))return;
    googleTimer=win.setTimeout(async()=>{
      googleTimer=null;
      if(!alive||busy)return;
      const tab=win.gBrowser.selectedTab,current=googleTarget(tab);
      if(!current)return;
      const dark=controller.effectiveDark();if(!needsGoogle(current,dark))return;
      const colourChanged=!!current.previous&&current.previous.dark!==dark;
      const state=beginGoogle(tab,current.ctx,dark);
      busy=true;refresh();
      try{
        if(colourChanged)await repaintGoogle(tab,current.ctx,dark);
        else{
          const healthy=await siteSetup.verifyGoogle(tab,dark),latest=googleTarget(tab);
          // A readback from a departing document cannot authorize a repaint of
          // a new document. Its next notification will verify that document.
          if(!alive||latest?.ctx.id!==current.ctx.id||latest.document!==current.document)return;
          if(healthy)finishGoogle(tab,current.ctx,state,true);
          else await repaintGoogle(tab,current.ctx,dark);
        }
        if(alive)delete win.__satError;
      }
      catch(e){reportSetupError(tab,current.ctx,e);}
      finally{busy=false;if(alive)refresh();}
    },0);
  }
  // While the selected page is still loading it cannot be sampled. Recheck
  // cheaply (no page query) in case its completion notification preceded the
  // loading flag update.
  function recheckLoading(target){
    if(target||loadingTimer!==null||doc.hidden||!alive)return;
    const tab=win.gBrowser.selectedTab;
    if(!tab||tab.closing||tab.hasAttribute('pending')||!tab.linkedBrowser?.webProgress?.isLoadingDocument)return;
    loadingTimer=win.setTimeout(()=>{loadingTimer=null;refresh();},LOADING_RECHECK_MS);
  }
  // Mutation records wake other observers even for an unchanged value.
  const setAttribute=(element,name,value)=>{if(element.getAttribute(name)!==value)element.setAttribute(name,value);};
  function refresh(){
    if(!alive||!controller)return;
    clearStaleError(win.gBrowser.selectedTab);
    if(menuMatches&&!menuMatches()){
      const stale=menu;menuMatches=null;menu=null;
      stale.hidePopup?.();stale.remove();
    }
    scheduleGoogle();
    const target=pageTarget();
    if(target)notePage(target);
    if(!sameDocument(pageWatch,target))cancelWatch();
    samplePage(false,target);
    recheckLoading(target);
    const btn=doc.getElementById(ID);if(!btn)return;
    try{
      const theme=visibleTheme(target),requestedDark=controller.effectiveDark(),dark=theme?theme==='dark':requestedDark,ctx=controller.currentContext();
      const recovery=hasDraft()?' Right-click to copy the unsent Google search.':'';
      const detection=theme?(dark!==requestedDark?` (page remains ${dark?'Dark':'Light'}; ${requestedDark?'Dark':'Light'} requested)`:''):' (page theme not detected; using the requested appearance)';
      const available=canChoose(ctx),disabled=busy||!available&&!recovery;
      const text=(busy?'Applying this website’s appearance…':
        !available?'Website appearance is unavailable on this page or in this workspace.':
        win.__satError?'Appearance unavailable: '+win.__satError:`Switch ${scopeNames[ctx.scope]} to ${dark?'Light':'Dark'}${ctx.site?' — '+ctx.site.label:''}${detection}`)+recovery;
      setAttribute(btn,'tooltiptext',text);setAttribute(btn,'aria-label',text);
      setAttribute(btn,'data-sat-page-theme',theme||'unknown');
      if(btn.disabled!==disabled)btn.disabled=disabled;
      const light=SAT_VARIANT==='sun'?ORIG_SUN:SAT_VARIANT==='sparkle'?ORIG_SPARKLE:getLightSrc();
      const src=dark?(SAT_VARIANT==='sine'?getMoonSrc():ORIG_MOON):light;
      const img=btn.querySelector('.toolbarbutton-icon');if(img)setAttribute(img,'src',src);
    }catch(e){setAttribute(btn,'tooltiptext','SAT: '+e.message);}
  }
  controller=createController({environment:satEnvironment(win,refresh),policy:AppearancePolicy});
  function matchesChoiceContext(ctx){
    const now=controller.currentContext();
    return now.scope===ctx.scope&&now.workspaceId===ctx.workspaceId&&now.siteKey===ctx.siteKey;
  }
  function choose(value,toggling=false){
    if(busy||!alive)return;
    const original=controller.currentContext();
    if(!canChoose(original))return;
    const tab=win.gBrowser.selectedTab,ctx=siteSetup.context(tab);
    if(!ctx||value==='inherit'&&!googleTarget(tab)){
      try{controller.choose(value);delete win.__satError;refresh();}catch(e){win.__satError=e.message;refresh();}return;
    }
    busy=true;refresh();
    return (async()=>{
      try{
        const setup=value==='inherit'?null:await siteSetup.ensure(tab);
        if(!alive||tab.closing||win.gBrowser.selectedTab!==tab||siteSetup.context(tab)?.href!==ctx.href)throw Error('The selected website changed before appearance could be applied');
        if(toggling&&setup){
          const explicitDark=setup.before==='Dark'||setup.before==='2';
          const explicitLight=setup.before==='Light'||setup.before==='1';
          if(explicitDark||explicitLight)value=explicitDark?'light':'dark';
        }
        // Settings can change while website setup is waiting. A workspace
        // choice must never become a choice for every workspace.
        if(!matchesChoiceContext(original))throw Error('Appearance settings changed. Choose the appearance again.');
        controller.choose(value);delete win.__satError;
        await repaintGoogle(tab,ctx,controller.effectiveDark(),true);
      }catch(e){reportSetupError(tab,ctx,e);}
      finally{busy=false;if(alive)refresh();}
    })();
  }
  function toggle(){
    if(busy||!alive)return;
    try{
      const target=pageTarget();
      if(!target)return choose(controller.effectiveDark()?'light':'dark',true);
      const original=controller.currentContext();
      busy=true;refresh();
      return (async()=>{
        let theme=null;
        try{const sample=await siteSetup.observeAppearance(target.tab);theme=sample?.theme;}
        catch{/* An unavailable read falls back to the requested appearance. */}
        if(!alive)return;
        busy=false;
        if(!samePage(target,pageTarget())||!matchesChoiceContext(original)){refresh();return;}
        pageSample={...target,theme:['light','dark'].includes(theme)?theme:null};
        return choose((theme?theme==='dark':controller.effectiveDark())?'light':'dark',true);
      })();
    }catch(e){busy=false;win.__satError=e.message;refresh();}
  }
  function context(event){
    if(!event.target.closest?.('#'+ID))return;
    const ctx=controller.currentContext(),available=canChoose(ctx),recovery=hasDraft();
    if(!available&&!recovery)return;
    event.preventDefault();event.stopPropagation();
    menu?.remove();menu=doc.createXULElement('menupopup');menu.id='sat-appearance-menu';
    // The native popup can stay open across a tab switch or navigation.
    // Recheck on command as well, since toolbar refreshes can be deferred.
    const popup=menu,target=new WeakRef(win.gBrowser.selectedTab);
    const href=target.deref().linkedBrowser?.currentURI?.spec;
    function matches(){
      const tab=target.deref();
      if(!alive||popup!==menu||!tab||tab.closing||tab!==win.gBrowser.selectedTab||tab.linkedBrowser?.currentURI?.spec!==href)return false;
      return matchesChoiceContext(ctx);
    }
    menuMatches=matches;
    // Leaving a custom submenu keeps the main menu open on the original tab.
    popup.addEventListener('popuphidden',event=>{if(event.target===popup&&menu===popup)menuMatches=null;});
    for(const [value,label] of available?[['dark','Dark'],['light','Light'],['system','System'],['inherit','Use browser default']]:[]){
      const item=doc.createXULElement('menuitem');item.id='sat-choice-'+value;
      item.setAttribute('label',label+' — '+scopeNames[ctx.scope]);item.setAttribute('type','radio');item.setAttribute('name','sat-appearance');
      if(controller.choice()===value)item.setAttribute('checked','true');
      item.addEventListener('command',()=>{if(matches())choose(value);});menu.appendChild(item);
    }
    if(recovery){
      const item=doc.createXULElement('menuitem');item.id='sat-copy-google-draft';item.setAttribute('label','Copy unsent Google search');
      item.addEventListener('command',()=>{
        if(!matches())return;
        const draft=siteSetup.pendingGoogleDraft?.(win.gBrowser.selectedTab);
        if(typeof draft==='string')Cc['@mozilla.org/widget/clipboardhelper;1'].getService(Ci.nsIClipboardHelper).copyString(draft);
      });menu.appendChild(item);
    }
    (doc.getElementById('mainPopupSet')||doc.documentElement).appendChild(menu);menu.openPopupAtScreen(event.screenX,event.screenY,true);
  }
  const api={controller,siteSetup,toggle,refresh,choose,get busy(){return busy;},stop(){
    if(!alive)return;alive=false;if(googleTimer!==null){win.clearTimeout(googleTimer);googleTimer=null;}
    clearStaleError(null);
    if(pageTimer!==null)win.clearInterval(pageTimer);if(loadingTimer!==null)win.clearTimeout(loadingTimer);clearSettle();cancelWatch();pageSample=null;
    win.removeEventListener('activate',activated);win.removeEventListener('deactivate',activated);doc.removeEventListener('visibilitychange',visibility);
    siteSetup.stop();favicons.stop();controller.stop();doc.removeEventListener('contextmenu',context,true);win.removeEventListener('unload',api.stop);
    menu?.remove();if(win.__zenSiteAppearanceToggle===api)delete win.__zenSiteAppearanceToggle;
    const any=Array.from(CustomizableUI.windows).some(w=>w.__zenSiteAppearanceToggle);
    if(!any)CustomizableUI.destroyWidget(ID);
  }};
  win.__zenSiteAppearanceToggle=api;
  if(!CustomizableUI.getWidget(ID)?.source)CustomizableUI.createWidget({id:ID,type:'button',defaultArea:CustomizableUI.AREA_NAVBAR,label:'Website Appearance',
    onCreated:btn=>btn.ownerDocument.defaultView.setTimeout(()=>btn.ownerDocument.defaultView.__zenSiteAppearanceToggle?.refresh(),0),
    onCommand:event=>{
      // Zen leaves the overflow panel open for disabled buttons. Close it
      // before toggle disables this one while it samples the page.
      CustomizableUI.hidePanelForNode?.(event.target);
      return event.target.ownerDocument.defaultView.__zenSiteAppearanceToggle?.toggle();
    }});
  doc.addEventListener('contextmenu',context,true);win.addEventListener('unload',api.stop,{once:true});
  win.addUnloadListener?.(api.stop);
  win.addEventListener('activate',activated);win.addEventListener('deactivate',activated);doc.addEventListener('visibilitychange',visibility);
  controller.start();pageTimer=win.setInterval(fallbackSample,FALLBACK_MS);return api;
}
if(document.readyState==='complete')startAppearanceToolbar(window);
else window.addEventListener('load',()=>startAppearanceToolbar(window),{once:true});
