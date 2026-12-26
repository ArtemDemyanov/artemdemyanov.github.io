;(() => {
  const panel = document.getElementById('portfolio-info')
  const header = document.querySelector('.pf-bar')
  if (self !== top || location.search.includes('preview=1')){header.remove();panel.remove();return}
  document.body.classList.add('pf-direct')
  const url = document.querySelector('link[rel="canonical"]').href
  const link=header.querySelector('.pf-back')
  if(location.protocol==='file:'||location.hostname==='127.0.0.1'||location.hostname==='localhost')link.href='../index.html'
  const details=header.querySelector('.pf-about')
  const sharing=header.querySelector('.pf-share')
  details.onclick=()=>panel.showModal()
  panel.querySelector('button').onclick=()=>panel.close()
  panel.querySelector('input').onclick=e=>e.target.select()
  header.querySelector('.pf-dismiss').onclick=()=>{header.remove();document.body.classList.remove('pf-direct')}
  sharing.onclick=async()=>{
    try{
      if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title:document.title,url});return}
      await navigator.clipboard.writeText(url)
      const msg=header.querySelector('.pf-message')
      msg.hidden=false;setTimeout(()=>msg.hidden=true,2300)
    }catch(error){if(error.name!=='AbortError'){panel.showModal();panel.querySelector('input').select()}}
  }
})()

;cloud.mount()
