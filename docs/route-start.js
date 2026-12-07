// Start every load at the cover instead of restoring the browser scroll offset.
(()=>{
 history.scrollRestoration='manual';
 const navigation=performance.getEntriesByType('navigation')[0];
 if(navigation?.type==='reload'){
  const url=new URL(location.href);
  url.searchParams.delete('review');
  url.searchParams.delete('model-review');
  history.replaceState(history.state,'',url.pathname+url.search+url.hash);
 }
 scrollTo(0,0);
})();
