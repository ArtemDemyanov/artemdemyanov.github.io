// Device sessions are scoped to one project. Local files work without a network.
const cloud=(()=>{
 const live=location.hostname==='artemdemyanov.github.io'&&location.protocol==='https:'
 const project=new URL(document.querySelector('link[rel=canonical]').href).pathname.split('/')[1]
 const api='https://cigtbbtmdphnqlntzfza.supabase.co/functions/v1/portfolio'
 const key=PROJECT+'.v2', auth=key+'.access',cache=key+'.cache',pending=key+'.pending'
 const timed=['shift','farina','sever','seance'].includes(project)
 const memory={};let durable=true
 function read(k){try{return localStorage.getItem(k)}catch{return memory[k]??null}}
 function write(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch{durable=false;memory[k]=v}}
 function json(k){try{return JSON.parse(read(k))}catch{return null}}
 let token=read(auth),version=+read(key+'.revision')||0,dirty=json(pending),meta=null,available={},boot=true
 let timer,task,starting,busy=false,problem='',status='Профиль',banner,panel,switcher
 const describe={session:'Срок входа истёк. Подключи профиль с другого устройства или начни заново.',code:'Код неверный, уже использован или истёк.',rate:'Слишком много запросов. Повтори через минуту.',network:'Нет связи с сервером. Проверь интернет.',unavailable:'Сервер временно недоступен.',conflict:'На другом устройстве есть более свежая версия. Загрузи её через профиль.',occupied:'Уже занято. Обновили доступность, выбери другой вариант.',cart:'Проверь количество в корзине.',dates:'Проверь дату, время и доступность.',invalid:'Проверь данные и ограничения полей.',limit:'Достигнут лимит профиля. Удали лишние записи.',storage:'Разреши хранение данных в браузере для входа.',answer:'Проверь ответ и положение ползунка.',missing:'Запись уже удалена.',lessons:'Сначала заверши все четыре урока.'}
 const labels={sever:'Поездки',shift:'Заказы и избранное',pulse:'Операции и лимиты',farina:'Корзина и заказы',tropa:'Маршруты и снаряжение',kite:'Задачи и история',grain:'Постеры и настройки',seance:'Билеты и подборка',chroma:'Уроки и заметки',modul:'Модели и сметы'}
 const glyph='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 18a5 5 0 1 1 0-10 6 6 0 0 1 11.6 1.6A4.3 4.3 0 0 1 18 18H7Z"/><path d="m9 13 2 2 4-4"/></svg>'
 function mark(s,error=''){
  problem=error;status=s
  if(switcher){
   switcher.innerHTML=glyph+'<span>'+esc(s)+'</span>'
   switcher.setAttribute('aria-label','Профиль · '+s)
   switcher.title='Профиль · '+(describe[error]||s)
   switcher.classList.toggle('sync-error',!!error)
  }
  if(parent!==window)parent.postMessage({kind:'portfolio:sync',title:s,error:!!error},location.origin)
 }
 const showError=(e)=>{
   const kind=describe[e.message]?e.message:'network'
   if(kind==='session'&&!dirty&&read(cache)){
    write(cache,null);write(key+'.revision',null);write(PROJECT+'.event',null)
    location.reload()
   }
   mark('Проверить',kind)
   if(banner)banner.textContent=describe[kind]
   if(panel?.open)draw()
   return kind
 }
 async function call(action,params={}){
   const res=await fetch(api,{method:'POST',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(18000),headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify({project,action,...params})})
   const result=await res.json().catch(()=>({error:'unavailable'}))
   if(!res.ok||result.error)throw Error(result.error||'unavailable')
   return result
 }
 function remember(r){
  if(r.token){token=r.token;write(auth,token)}
  if(r.inventory)available=r.inventory
  if(r.revision!==undefined){
   version=r.revision
   write(key+'.revision',String(version))
   meta={profile:r.profile,updated:r.updated,devices:r.devices,history:r.history}
  }
 }
 async function ensure(){
  if(!durable)throw Error('storage')
  if(!token){
   starting??=call('start').then(remember).finally(()=>{starting=null})
   await starting
  }
  if(!durable)throw Error('storage')
  if(read(auth)!==token)throw Error('session')
 }
 function keep(data){write(cache,JSON.stringify(data))}
 function start(defaults){
   if(!live)return defaults
   return {...defaults,...json(cache)}
 }
 function safe(data){
  const copy=structuredClone(data)
  if(timed){delete copy.trips;delete copy.tickets;delete copy.orders}
  if(project==='chroma')delete copy.done
  return copy
 }
 function local(data){
  if(boot||!live)return
  keep(data)
  const input=safe(data)
  if(!Object.keys(input).length)return
  dirty={input,revision:version,request:crypto.randomUUID()}
  write(pending,JSON.stringify(dirty))
  clearTimeout(timer)
  if(problem==='conflict'||problem==='session')return
  mark('Сохранение')
  timer=setTimeout(()=>flush().catch(showError),350)
 }
 async function flush(){
  clearTimeout(timer)
  if(task)return task
  if(!dirty)return
  task=(async()=>{
   await ensure()
   while(dirty){
    const job=dirty
    mark('Сохранение')
    const r=await call('save',job)
    remember(r)
    if(dirty===job){
      keep(r.data);dirty=null
      if(json(pending)?.request===job.request)write(pending,null)
    }else{
      dirty.revision=version
      write(pending,JSON.stringify(dirty))
    }
   }
   mark('Сохранено')
  })().finally(()=>{task=null})
  return task
 }
 function inventory(){return available}
 async function refresh(){
  if(!live||!timed)return
  try{
   available=(await call('inventory')).inventory
   if(project==='sever')results()
   if(project==='shift'&&!modal.open)list()
   if(project==='seance'&&$('#selection')&&modal.open){
    picked=picked.filter(i=>!locked(i))
    seats()
   }
  }catch{if(!problem)mark('Нет связи','network')}
 }
 async function commit(action,input){
  if(busy)return false
  busy=true
  const root=modal.open?modal:app
  const was=root.inert
  const progress=document.createElement('div')
  progress.className='db-progress';progress.role='status';progress.textContent='Проверяем на сервере…'
  root.setAttribute('aria-busy','true');root.append(progress)
  const block=(e)=>{e.stopImmediatePropagation();e.preventDefault()}
  for(const name of ['click','submit','cancel','input'])root.addEventListener(name,block,true)
  try{
    await ensure()
    if(project==='chroma'&&!version&&!dirty)local(state)
    await flush()
    mark('Проверка')
    const r=await call(action,{input,revision:version,request:crypto.randomUUID()})
    remember(r);keep(r.data)
    Object.assign(state,r.data)
    mark('Сохранено')
    return true
  }catch(e){
    const kind=showError(e)
    if(kind==='occupied')await refresh()
    const old=root.querySelector('.db-warning');if(old)old.remove()
    const warning=document.createElement('div');warning.className='db-warning';warning.role='alert'
    warning.textContent=describe[kind]+' Подтверждение не получено.'
    const target=root.querySelector('form,.dialogbody')||root
    target.prepend(warning);warning.scrollIntoView({block:'nearest'})
    return false
  }finally{
    busy=false;root.removeAttribute('aria-busy');progress.remove();root.inert=was
    for(const name of ['click','submit','cancel','input'])root.removeEventListener(name,block,true)
  }
 }
 function titleOrder(o){
  if(!live||!o.until)return 'Демо'
  return o.until>Date.now()?'Резерв до '+new Date(o.until).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}):'Резерв истёк'
 }
 function reset(){
  for(const k of [auth,cache,pending,key+'.revision',PROJECT+'.event'])write(k,null)
  location.reload()
 }
 async function reload(force=false){
  if(!token)return
  const old=version,r=await call('load')
  if(busy&&!force)return
  if(!force&&(dirty||task)){
   if(!task&&r.revision!==old&&r.revision!==dirty?.revision){mark('Конфликт','conflict')}
   return
  }
  if(force||r.revision>old||(!json(cache)&&r.data)){
   if(!force&&modal.open){mark('Обновить','conflict');return}
   remember(r);write(pending,null);if(r.data)keep(r.data);else write(cache,null);location.reload();return
  }
  if(r.revision<version)return
  remember(r);mark(r.revision?'Сохранено':'Профиль')
  if(panel.open)draw()
 }
 const btnHtml=(a,t,cl='')=>'<button type="button" class="'+cl+'" data-sync="'+a+'">'+esc(t)+'</button>'
 function draw(mode='',code=''){
   const when=s=>new Date(s).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'})
   const summary={pulse:'Баланс, ₽',modul:'Смета, ₽',tropa:'Вещей собрано',kite:'Готовых задач',grain:'Версий',chroma:'Уроков пройдено',seance:'В подборке',shift:'Корзина, ₽',farina:'Корзина, ₽'}
   const result=x=>{
      if(x.operation==='cancel'||x.metric===null)return ''
      const name=x.operation==='place'?'Итого, ₽':summary[project]
      return name?'<br>'+name+' · '+esc(num(x.metric)):''
   }
   const operation={save:'Сохранение',answer:'Задание выполнено',place:'Резерв создан',cancel:'Резерв отменён'}
   let contents=''
   if(mode==='code'){
     contents='<h3>Вход на другом устройстве</h3><p>Открой этот же сайт на втором устройстве. В профиле выбери «Ввести код».</p><output>'+esc(code.match(/.{4}/g).join(' '))+'</output><p>Одноразовый код действует 5 минут и даёт доступ к данным этого проекта. Не показывай его посторонним.</p>'+btnHtml('back','Готово','db-primary')
   }else if(mode==='join'){
     contents='<h3>Ввести код</h3><p>На первом устройстве открой профиль и нажми «Подключить устройство».</p><label>Код из 12 знаков<input id="join-code" maxlength="16" spellcheck="false" autocomplete="off" placeholder="AB12 CD34 EF56"></label>'+btnHtml('connect','Подключиться','db-primary')+btnHtml('back','Отмена')
   }else if(['erase','logout','replace','forget'].includes(mode)){
     contents='<h3>'+({erase:'Удалить профиль?',logout:'Выйти на этом устройстве?',replace:'Загрузить с сервера?',forget:'Очистить локальную копию?'})[mode]+'</h3><p>'+({erase:'Записи этого проекта и доступ со всех устройств будут удалены без возможности восстановления.',logout:'Локальная копия будет удалена. Для повторного входа понадобится код с другого подключённого устройства.',replace:'Несинхронизированные правки будут заменены последней версией сервера. Сначала можно скачать свою копию.',forget:'Копия данных этого проекта исчезнет с устройства. Серверные записи сохранятся до окончания срока хранения.'})[mode]+'</p>'+btnHtml('export','Скачать мои данные')+btnHtml('yes-'+mode,'Подтвердить','db-primary')+btnHtml('back','Отмена')
   }else{
     contents='<h3>'+esc(labels[project])+'</h3>'
     if(problem)contents+='<p role="alert" class="db-warning">'+esc(describe[problem])+'</p>'
     if(token){
      contents+='<p>'+(meta?'Профиль '+esc(meta.profile)+' · устройств '+meta.devices+'<br>Версия '+version+' · '+esc(when(meta.updated)):'Профиль этого устройства')+'</p>'
      if(dirty&&!['session','conflict'].includes(problem))contents+=btnHtml('retry','Синхронизировать','db-primary')
      if(problem==='session')contents+=btnHtml('forget','Сбросить подключение')
      else contents+=btnHtml('refresh','Загрузить с сервера')+btnHtml('pair','Подключить устройство','db-primary')
      if(meta?.devices>1)contents+=btnHtml('revoke','Отключить другие устройства')
      if(meta?.history?.length)contents+='<details><summary>История сохранений</summary>'+meta.history.map(x=>'<p>'+esc(operation[x.operation]||'Изменение')+' · '+x.revision+'<br>'+esc(when(x.recorded_at))+result(x)+'</p>').join('')+'</details>'
      contents+=btnHtml('export','Скачать данные JSON')+btnHtml('logout','Выйти')+btnHtml('erase','Удалить профиль','db-danger')
     }else{
      contents+='<p>При первом изменении появится гостевой профиль. Данные этого сайта сохраняются на сервере. Подключи второе устройство по одноразовому коду.</p>'+btnHtml('begin','Создать профиль','db-primary')+btnHtml('join','Ввести код')
      if(dirty)contents+=btnHtml('retry','Повторить сохранение')
     }
     if(read(PROJECT))contents+=btnHtml('legacy','Скачать старую локальную копию')
     contents+='<small>Используй только тестовые данные. Сессия действует 30 дней с последней записи. Профили без изменений более 90 дней очищаются.'+(timed?' Демо-резерв действует один час. Оплата и исполнение заказов отключены.':'')+'</small>'
   }
   panel.innerHTML='<div class="db-head"><b>Профиль проекта</b>'+btnHtml('close','Закрыть')+'</div><div class="db-body">'+contents+'</div>'
   panel.scrollTop=0
 }
 async function menu(a){
  if(a==='close')return panel.close()
  if(a==='back')return draw()
  if(['join','erase','logout','forget'].includes(a))return draw(a)
  if(a==='export'||a==='legacy')return download(project+'.json',a==='legacy'?read(PROJECT):JSON.stringify(state,null,2),'application/json')
  if(a==='refresh'&&(dirty||problem==='conflict'))return draw('replace')
  const box=panel.querySelector('.db-body');box.inert=true
  panel.setAttribute('aria-busy','true')
  try{
   if(a==='connect'){
    const code=$('#join-code').value.replace(/\s/g,'')
    if(!/^[a-f0-9]{12}$/i.test(code))throw Error('code')
    const r=await call('join',{code});remember(r);if(r.data)keep(r.data);else write(cache,null);write(pending,null);location.reload();return
   }
   if(a==='begin'){await ensure();mark('Профиль');if(dirty)await flush()}
   if(a==='retry')await flush()
   if(a==='pair'){
     await flush()
     return draw('code',(await call('link')).code)
   }
   if(a==='revoke'){await call('revoke');await reload()}
   if(a==='yes-forget')return reset()
   if(a==='yes-logout'||a==='yes-erase'){await call(a.slice(4));return reset()}
   if(a==='refresh'||a==='yes-replace'){await reload(true);return}
   draw()
  }catch(e){showError(e)}
  finally{box.inert=false;panel.removeAttribute('aria-busy')}
 }
 function mount(){
  if(!live)return
  panel=document.createElement('dialog');panel.className='db-panel';panel.setAttribute('aria-label','Профиль проекта')
  panel.onclick=e=>{const node=e.target.closest('[data-sync]');if(node)menu(node.dataset.sync)}
  document.body.append(panel)
  banner=document.createElement('div');banner.className='db-sr';banner.role='status';document.body.append(banner)
  switcher=document.createElement('button');switcher.className='db-switch';switcher.type='button'
  function open(){draw();if(!panel.open)panel.showModal()}
  switcher.onclick=open
  document.querySelector('.pf-right')?.prepend(switcher)
  document.querySelector('.pf-dismiss')?.addEventListener('click',()=>{switcher.classList.add('db-float');document.body.append(switcher)})
  window.addEventListener('message',e=>{if(e.source===parent&&e.origin===location.origin&&e.data==='portfolio:profile')open()})
  window.addEventListener('online',()=>{if(dirty)flush().catch(showError);else if(token)reload().catch(showError)})
  window.addEventListener('storage',e=>{if(e.key===auth&&e.newValue!==token)location.reload();if(e.key===key+'.revision'&&Number(e.newValue)>version&&!busy&&!task)mark('Обновить','conflict')})
  window.addEventListener('pagehide',()=>{if(dirty&&!task)flush().catch(()=>{})})
  mark(token?'Загрузка':'Профиль')
  boot=false
  document.addEventListener('visibilitychange',()=>{
   if(!document.hidden&&!task&&!busy&&!dirty&&!modal.open&&!panel.open){
     if(token)reload().then(()=>{if(project==='sever')results()}).catch(showError)
     else if(timed)refresh()
   }
  })
  if(dirty)flush().catch(showError)
  else if(token)reload().then(()=>{if(timed&&project==='sever')results()}).catch(showError)
  else if(timed)refresh()
 }
 return {live,local,start,commit,mount,refresh,inventory,titleOrder}
})()
