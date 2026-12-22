(() => {
  const input=document.getElementById('query');
  const cards=[...document.querySelectorAll('[data-card]')];
  const status=document.getElementById('results');
  const update=()=>{
    const terms=input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let n=0;
    for(const card of cards){
      const label=card.textContent.toLowerCase();
      card.hidden=!terms.every(t=>label.includes(t));
      if(!card.hidden)n++;
    }
    status.textContent=n ? n+' '+(n===1?'activity':'activities') : 'No activities match. Clear the search to see all models.';
  };
  document.getElementById('filter').hidden=false;
  input.addEventListener('input',update);
  document.getElementById('clear').addEventListener('click',()=>{
    input.value='';update();input.focus();
  });
})();
