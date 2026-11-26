import {API_BASE_URL, MEDIA_BASE_URL} from "../services/apiConfig";
import {useLocation} from 'react-router-dom';
import React, { useEffect, useState, useRef } from 'react';
import Select from 'react-select';
import Cropper from 'react-easy-crop';
import getCroppedImg from '../utils/CropImage';
import { adminFetch } from '../utils/adminApi';

export default function ImageCropUpload() {
    const uploadLock=useRef(false),fileInput=useRef(null);
    const {state}=useLocation();
    const initial=state?.libraryImage;
    const [kind, setKind] = useState(initial?.kind || 'product');
    const [editingImageId,setEditingImageId]=useState(initial?.imageId||null);
    const [bannerId,setBannerId]=useState(initial?.kind==='poster'?initial.id:'');
    const [categories, setCategories] = useState([]);
    const [category, setCategory] = useState(null);
    const [products, setProducts] = useState([]);
    const [product, setProduct] = useState(initial?.kind==='product'?{value:Number(initial.id),label:initial.name}:null);
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState(null);
    const [image, setImage] = useState('');
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [area, setArea] = useState(null);
    const [cropped, setCropped] = useState(null);
    const [preview, setPreview] = useState('');
    const [saved, setSaved] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [status, setStatus] = useState('');
    const api = API_BASE_URL;
    const media = MEDIA_BASE_URL;
    const target = kind === 'poster' ? (/^\d+$/.test(bannerId)?{value:bannerId,label:'Banner #'+bannerId}:null) : kind === 'product' ? product : category;
    const limit = kind === 'product' ? 2 : 5;

    useEffect(() => {
        let active = true;
        adminFetch(api + '/catalog/categories')
            .then(r => { if (!r.ok) throw Error('Unable to load categories.'); return r.json(); })
            .then(data => { if (active) {setCategories(data);const match=data.find(c=>c.Id===Number(initial?.categoryId));if(match)setCategory({value:match.Id,label:match.Name})} })
            .catch(e => { if (active) setError(e.message); });
        return () => { active = false; };
    }, [api]);
    useEffect(() => {
        let active = true;
        setProducts([]);
        if (!category || kind !== 'product') { setLoading(false); return; }
        setLoading(true);
        adminFetch(api + '/catalog/products?Id=' + category.value)
            .then(r => { if (!r.ok) throw Error('Unable to load products.'); return r.json(); })
            .then(data => { if (active) setProducts(data); })
            .catch(e => { if (active) setError(e.message); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [api, category, kind]);
    useEffect(() => {let active=true;if(initial?.url&&/^\/(media-files|uploads|category-images|posters)\//.test(initial.url)){adminFetch(media+initial.url).then(r=>{if(!r.ok)throw Error('Unable to open the saved image.');return r.blob()}).then(blob=>{if(active)setFile(blob)}).catch(e=>active&&setError(e.message));}return()=>{active=false};},[media,initial]);
    useEffect(() => {
        if (!file) { setImage(''); return; }
        const url = URL.createObjectURL(file); setImage(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);
    useEffect(() => {
        if (!cropped) { setPreview(''); return; }
        const url = URL.createObjectURL(cropped); setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [cropped]);
    const invalidate = () => { setCropped(null); setSaved(''); setStatus(''); setError(''); };
    const reset = (clearTarget=false) => { if(clearTarget)setEditingImageId(null);invalidate(); setFile(null); setArea(null); setCrop({ x: 0, y: 0 }); setZoom(1); };
    const choose = event => {
        reset(); const selected = event.target.files[0];
        if (!selected) return;
        if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(selected.type)) { setError('Choose a JPG, PNG, WebP or GIF image.'); return; }
        if (selected.size > 5 * 1024 * 1024) { setError('Choose an image of 5 MB or smaller.'); return; }
        setFile(selected);
    };
    async function prepare() {
        if (!image || !area || busy) return;
        setBusy(true); setError(''); setStatus(''); setSaved(''); setCropped(null);
        try {
            const blob = await getCroppedImg(image, area);
            if (blob.size > limit * 1024 * 1024) throw Error(`The cropped image exceeds ${limit} MB. Choose a smaller source image.`);
            setCropped(blob);
        } catch (e) { setError(e.message || 'Unable to crop this image.'); }
        finally { uploadLock.current=false;setBusy(false); }
    }
    async function save() {
        if (!cropped || !target || busy || uploadLock.current) return;
        uploadLock.current=true;
        setBusy(true); setError(''); setStatus('Saving image...'); setSaved('');
        try {
            const body = new FormData(); body.append('image', cropped, 'cropped-image.jpg');
            const response = await adminFetch(media + (kind === 'poster' ? '/upload-poster/' : kind === 'product' ? '/upload-image/' : '/upload-category-image/') + target.value + (kind==='product'&&editingImageId?'?imageId='+encodeURIComponent(editingImageId):''), { method: 'POST', body });
            const result = await response.json();
            if (!response.ok || !result.success) throw Error(result.message || 'Unable to save the image.');
            reset();setImage('');setPreview('');if(fileInput.current)fileInput.current.value='';setStatus(`Image saved to ${target.label}. Previous uploads are retained.`);
        } catch (e) { setStatus(''); setError(e.message || 'Upload failed. Please try again.'); }
        finally { setBusy(false); }
    }
    const selectProps = { className: 'catalog-select', classNamePrefix: 'catalog-select', isClearable: true, isDisabled: busy };
    return <section className="profile-card image-studio">
        <label htmlFor="studio-target">Save image for</label>
        <select id="studio-target" value={kind} disabled={busy} onChange={e => { setKind(e.target.value); setProduct(null); reset(true); }}>
            <option value="product">Product</option><option value="category">Category</option><option value="poster">Banner</option>
        </select>
        {kind==='poster'&&<><label htmlFor="studio-banner">Banner ID</label><input id="studio-banner" inputMode="numeric" value={bannerId} disabled={busy} onChange={e=>{setBannerId(e.target.value.replace(/\D/g,''));reset()}}/></>}
        {kind!=='poster'&&<><label htmlFor="studio-category">Category</label>
        <Select {...selectProps} inputId="studio-category" value={category} options={categories.map(c => ({ value: c.Id, label: c.Name }))} onChange={value => { setCategory(value); setProduct(null); reset(); }} /></>}
        {kind === 'product' && category && <><label htmlFor="studio-product">Product</label><Select {...selectProps} inputId="studio-product" value={product} isLoading={loading} options={products.map(p => ({ value: p.ID, label: p.ItemName }))} onChange={value => { setProduct(value); reset(true); }} /></>}
        {target && <><label htmlFor="studio-file">Choose an image (up to 5 MB)</label><input key={kind + '-' + target.value} ref={fileInput} id="studio-file" type="file" disabled={busy} accept="image/jpeg,image/png,image/webp,image/gif" onChange={choose} /></>}
        {image && <>
            <div className="studio-crop" style={{ pointerEvents: busy ? 'none' : 'auto' }}><Cropper image={image} crop={crop} zoom={zoom} aspect={1} onCropChange={value => { setCrop(value); invalidate(); }} onZoomChange={value => { setZoom(value); invalidate(); }} onCropComplete={(_, pixels) => setArea(pixels)} onMediaLoaded={() => setError('')} onError={() => { setError('This image could not be opened. Choose another file.'); setArea(null); }} /></div>
            <label htmlFor="studio-zoom">Zoom</label><input id="studio-zoom" type="range" min="1" max="3" step="0.1" value={zoom} disabled={busy} onChange={e => { setZoom(Number(e.target.value)); invalidate(); }} />
            <button type="button" className="auth-submit" disabled={busy || !area} onClick={prepare}>Preview crop</button>
        </>}
        {preview && <div className="studio-preview"><h2>{saved ? 'Saved image' : 'Crop preview'}</h2><img src={saved || preview} alt={saved ? 'Saved image' : 'Cropped image preview'} /><p>Save this image to <strong>{target?.label}</strong> ({kind}).</p><button type="button" className="auth-submit" disabled={busy || !!saved} onClick={save}>{busy ? 'Saving...' : saved ? 'Saved' : 'Save image'}</button></div>}
        {error && <p role="alert" className="auth-error">{error}</p>}<p role="status" aria-live="polite">{status}</p>
    </section>;
}
