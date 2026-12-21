// Run before styles to apply a saved preference without a flash of the other theme.
(()=>{
 const key='tailorstudio.ui-theme.v1',choices=['dark','light','system'];
 const normalize=value=>choices.includes(value)?value:'dark';
 const system=window.matchMedia('(prefers-color-scheme: dark)');
 let preference;try{preference=normalize(localStorage.getItem(key));}catch{preference='dark';}
 function apply(){
  const resolved=preference==='system'?(system.matches?'dark':'light'):preference;
  document.documentElement.dataset.theme=resolved;document.documentElement.dataset.themePreference=preference;
  document.documentElement.style.colorScheme=resolved;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',resolved==='dark'?'#101114':'#f5f4f8');
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content',resolved);
  document.querySelectorAll('[data-ui-theme]').forEach(picker=>picker.value=preference);
 }
 apply();document.addEventListener('DOMContentLoaded',apply);
 document.addEventListener('change',event=>{if(!event.target.matches('[data-ui-theme]'))return;preference=normalize(event.target.value);try{localStorage.setItem(key,preference);}catch{}apply();});
 system.addEventListener('change',()=>{if(preference==='system')apply();});
 window.addEventListener('storage',event=>{if(event.key===key || event.key===null){preference=normalize(event.newValue);apply();}});
})();
