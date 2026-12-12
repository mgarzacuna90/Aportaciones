function pdf(){
  const p=P(),t=tot(p),D=new window.jspdf.jsPDF(),W=D.internal.pageSize.getWidth();let y=20;
  const ln=(s,sz=11,b=false)=>{D.setFont('helvetica',b?'bold':'normal');D.setFontSize(sz);D.splitTextToSize(s,W-30).forEach(l=>{if(y>280){D.addPage();y=20}D.text(l,15,y);y+=sz*.5+2.5})};
  ln(p.name,20,true);y+=2;if(p.desc)ln(p.desc,11);y+=4;
  ln('Total abonos: '+m(t.ab),11);ln('Total gastos: '+m(t.ga),11);ln('Saldo: '+m(t.ab-t.ga),13,true);y+=4;
  ln('Personas que aportaron',14,true);
  const ids=[...new Set([...mem(p),...p.pays.map(a=>a.pid)])];
  ids.forEach((id,idx)=>ln((idx+1)+'. '+pname(id)+' — '+m(paid(p,id))+' ('+(owe(p,id)<=0?'pagado':'pendiente '+m(owe(p,id)))+')'));
  if(!ids.length)ln('Sin participantes');y+=4;
  ln('Gastos',14,true);
  [...p.exps].sort((a,b)=>a.date.localeCompare(b.date)).forEach(x=>ln(x.date+'  '+m(x.amt)+'  '+x.desc));
  if(!p.exps.length)ln('Sin gastos');y+=4;
  D.addPage();y=20;ln('Comprobantes',20,true);y+=4;
  const pi=[...p.exps].filter(a=>a.img).sort((a,b)=>a.date.localeCompare(b.date));
  if(!pi.length)ln('Sin comprobantes de gastos',11);
  const g=6,cw=(W-30-g)/2,ch=80,rh=ch+14;let col=0;
  pi.forEach(a=>{if(col===0&&y+rh>280){D.addPage();y=20}
    const x0=15+col*(cw+g);
    try{const pr=D.getImageProperties(a.img),k=Math.min(cw/pr.width,ch/pr.height),w=pr.width*k,h=pr.height*k;D.addImage(a.img,'JPEG',x0+(cw-w)/2,y+(ch-h)/2,w,h)}catch(x){}
    D.setDrawColor(200);D.rect(x0,y,cw,ch);
    D.setFont('helvetica','normal');D.setFontSize(9);D.text(D.splitTextToSize(a.desc,cw)[0],x0,y+ch+4);D.text(a.date+'  '+m(a.amt),x0,y+ch+9);
    col++;if(col===2){col=0;y+=rh}});
  dl((p.name||'proyecto').replace(/[^\w\-áéíóúñ ]/gi,'')+'.pdf',D.output('blob'));
}
