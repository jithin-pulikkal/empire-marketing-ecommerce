import React,{useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,Expand,X} from 'lucide-react';
export default function ProductGallery({images=[],name='Product',onMove,busy=false}){
 const [selected,setSelected]=useState('');const dialog=useRef(null);
 const current=images.includes(selected)?selected:images[0];const position=Math.max(0,images.indexOf(current));
 useEffect(()=>{if(!images.length)dialog.current?.close()},[images.length]);
 const step=direction=>setSelected(images[(position+direction+images.length)%images.length]);
 if(!images.length)return <div className="product-gallery-empty">No product images yet.</div>;
 return <section className="product-gallery" aria-label={name+' image gallery'}>
  <div className="gallery-stage"><button className="gallery-enlarge" onClick={()=>dialog.current.showModal()} aria-label="Enlarge product image"><img src={current} alt={name+' - view '+(position+1)}/><span><Expand size={16}/> Enlarge</span></button>{images.length>1&&<><button className="gallery-prev" aria-label="Previous image" onClick={()=>step(-1)}><ChevronLeft/></button><button className="gallery-next" aria-label="Next image" onClick={()=>step(1)}><ChevronRight/></button></>}</div>
  <p className="gallery-counter" aria-live="polite">View {position+1} of {images.length}{position===0?' � Main photo':''}</p>
  <div className="gallery-thumbnails">{images.map((url,index)=><div className="gallery-thumbnail" key={url}><button aria-label={'View image '+(index+1)} aria-pressed={url===current} className={url===current?'selected':''} onClick={()=>setSelected(url)}><img src={url} alt={name+' thumbnail '+(index+1)}/><span>{index===0?'Main':index+1}</span></button>{onMove&&<div className="gallery-order"><button aria-label={'Move image '+(index+1)+' earlier'} disabled={busy||index===0} onClick={()=>onMove(index,-1)}><ChevronLeft size={16}/></button><button aria-label={'Move image '+(index+1)+' later'} disabled={busy||index===images.length-1} onClick={()=>onMove(index,1)}><ChevronRight size={16}/></button></div>}</div>)}</div>
  <dialog ref={dialog} className="gallery-lightbox" onClick={e=>{if(e.target===e.currentTarget)dialog.current.close()}} onKeyDown={e=>{if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}if(e.key==='ArrowRight'){e.preventDefault();step(1)}}}><button className="gallery-close" onClick={()=>dialog.current.close()} aria-label="Close image preview"><X/></button><img src={current} alt={name+' - enlarged view '+(position+1)}/>{images.length>1&&<div><button aria-label="Previous enlarged image" onClick={()=>step(-1)}><ChevronLeft/></button><span>{position+1} / {images.length}</span><button aria-label="Next enlarged image" onClick={()=>step(1)}><ChevronRight/></button></div>}</dialog>
 </section>
}
