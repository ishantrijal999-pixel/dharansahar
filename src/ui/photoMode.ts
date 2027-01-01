export function savePhoto(canvas:HTMLCanvasElement){
 const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download='dharan.png';a.click();}
