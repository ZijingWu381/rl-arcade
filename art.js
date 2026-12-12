// The connected player displays Gymnasium's own image without painting scenery.
// Only standalone play and vector-only files use the simple diagrams below.
const art=(()=>{
 let presented=null;
 function nativeFrame(canvas,f){
  if(presented===f)return;
  presented=f;
  const image=new Image();
  image.onload=()=>{
   if(presented!==f||!isClassic()||frame()!==f)return;
   if(canvas.width!==image.width||canvas.height!==image.height){
    canvas.width=image.width;canvas.height=image.height
   }
   canvas.getContext('2d').drawImage(image,0,0);
  };
  image.onerror=()=>{
   if(presented!==f||!isClassic()||frame()!==f)return;
   diagram(canvas,current().key,f.obs,f.scene);
   toast('Saved image could not be decoded. Showing the vector diagram.')
  };
  image.src='data:image/png;base64,'+f.renderPng
 }
 function diagram(canvas,id,o,scene){
  const c=canvas.getContext('2d'),black='#000',white='#fff';
  const line=(x,y,X,Y,width=1,color=black)=>{
   c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
  };
  const disk=(x,y,r,color)=>{c.beginPath();c.fillStyle=color;c.arc(x,y,r,0,Math.PI*2);c.fill()};
  const poly=(points,color)=>{c.fillStyle=color;c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();c.fill()};
  const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const H=id==='acrobot'?500:400,W=id==='acrobot'?500:600;
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  box(0,0,W,H,id==='lander'?black:white);
  if(id==='cartpole'){
   const x=300+o[0]*125,y=292;
   box(x-25,285,50,30,black);c.save();c.translate(x,y);c.rotate(o[2]);box(-5,-120,10,125,'#ca9865');c.restore();
   disk(x,y,5,'#8184cb');line(0,300,600,300);
  }else if(id==='mountaincar'){
   const scale=600/1.8,y=x=>400-(.45*Math.sin(3*x)+.55)*scale;
   c.beginPath();for(let i=0;i<=600;i++)c.lineTo(i,y(i/scale-1.2));c.lineWidth=1;c.strokeStyle=black;c.stroke();
   const fx=scale*1.7,fy=y(.5);line(fx,fy,fx,fy-50);
   poly([[fx,fy-50],[fx,fy-40],[fx+25,fy-45]],'#cccc00');
   c.save();c.translate((o[0]+1.2)*scale,y(o[0])-10);c.rotate(-Math.cos(3*o[0]));
   box(-20,-20,40,20,black);for(const i of [-10,10])disk(i,0,8,'#808080');c.restore()
  }else if(id==='acrobot'){
   const L=500/4.4,a=Math.atan2(o[1],o[0]);let x=250,y=250;
   line(0,y-L,500,y-L);
   for(const angle of [a,a+Math.atan2(o[3],o[2])]){
    const u=x+L*Math.sin(angle),v=y+L*Math.cos(angle);
    line(x,y,u,v,.2*L,'#00cccc');disk(x,y,.1*L,'#cccc00');x=u;y=v
   }
  }else if(id==='lander'){
   const X=x=>x*30,Y=y=>400-y*30;
   if(scene)poly([[0,400],...scene.ground.map(([x,y])=>[X(x),Y(y)]),[600,400]],white);
   else line(240,301,360,301,2,white);
   for(const x of [240,360]){line(x,301,x,251,2,white);poly([[x,251],[x,261],[x+25,256]],'#ddcc00')}
   const [x,y,t]=scene?.body||[10+o[0]*10,10/3+.6+20/3*o[1],o[4]];
   for(let i=0;i<2;i++){
    const [u,v,r]=scene?.legs?.[i]||[x+(i?-1:1)*.67,y-.5,0];
    line(X(u)+8*Math.sin(r),Y(v)+8*Math.cos(r),X(u)-8*Math.sin(r),Y(v)-8*Math.cos(r),4,'#936bce')
   }
   c.save();c.translate(X(x),Y(y));c.rotate(-t);
   poly([[-17,10],[17,10],[17,0],[14,-17],[-14,-17],[-17,0]],'#9981cd');c.restore()
  }
 }
 function draw(canvas,g,f){
  if(f.renderPng){nativeFrame(canvas,f);return}
  presented=null;diagram(canvas,g.key,f.obs,f.scene)
 }
 function icon(canvas,id){
  canvas.width=canvas.height=52;
  const c=canvas.getContext('2d');
  c.strokeStyle='#b9bcd1';c.fillStyle='#b9bcd1';c.lineWidth=3;c.lineJoin='round';c.lineCap='round';
  const line=(...pts)=>{c.beginPath();for(const p of pts)c.lineTo(...p);c.stroke()};
  if(id==='cartpole'){c.strokeRect(10,30,31,12);line([25,30],[18,5]);line([5,44],[46,44])}
  if(id==='acrobot'){line([13,8],[38,21],[19,43]);for(const [x,y] of [[13,8],[38,21],[19,43]]){c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fill()}}
  if(id==='mountaincar'){line([4,26],[9,37],[17,42],[26,41],[45,19]);c.strokeRect(9,22,17,9);line([38,26],[38,6],[48,11],[38,15])}
  if(id==='lander'){line([12,29],[17,10],[35,10],[40,29],[12,29]);line([15,30],[9,41],[4,41]);line([37,30],[43,41],[48,41])}
 }
 return {draw,icon,invalidate:()=>{presented=null}}
})();
