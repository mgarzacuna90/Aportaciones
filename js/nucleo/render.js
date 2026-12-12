function render(){fillP();fillT();
  const p=V.pid&&P();
  $('#app').innerHTML=p?proj(p):home();
  document.title=p?p.name:'Aportaciones';
}
