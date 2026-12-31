// Google AdSense, homepage only. Nothing loads until both values are filled in.
// Ads stay off the game screens, where fast drawing would cause accidental clicks.
const ADS={
 client:'', // publisher ID, for example ca-pub-0000000000000000
 slot:''    // ad unit ID from AdSense > Ads > By ad unit, numbers only
};
(()=>{
 const box=document.getElementById('ad'),home=document.getElementById('home');
 if(!box||!/^ca-pub-\d{10,20}$/.test(ADS.client)||!/^\d+$/.test(ADS.slot))return;
 let shown=false;
 function show(){
  if(shown||home.hidden)return; // an ad needs a visible space to measure
  shown=true;box.hidden=false;
  const unit=document.createElement('ins');
  unit.className='adsbygoogle';unit.style.display='block';
  Object.assign(unit.dataset,{adClient:ADS.client,adSlot:ADS.slot,adFormat:'auto',fullWidthResponsive:'true'});
  box.append(unit);
  const code=document.createElement('script');
  code.async=true;code.crossOrigin='anonymous';
  code.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+ADS.client;
  code.onerror=()=>{box.hidden=true};
  document.head.append(code);
  (window.adsbygoogle=window.adsbygoogle||[]).push({})
 }
 show();addEventListener('hashchange',show)
})();
