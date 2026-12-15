function render(){fillP();fillT();fillC();
  const p=V.pid&&P();
  $('#app').innerHTML=p?proj(p):home();
  document.title=p?p.name:'Aportaciones';
  if(p&&!HP)setTimeout(ensurePr,300);
}
