import {useEffect,useState} from 'react';
import {adminFetch} from '../../utils/adminApi';
import {API_BASE_URL} from '../../services/apiConfig';
export default function useAdminData(path,refresh=0){
  const [state,setState]=useState({data:null,loading:true,error:''});
  useEffect(()=>{if(!path){setState({data:null,loading:false,error:''});return;}
    const controller=new AbortController();setState({data:null,loading:true,error:''});
    adminFetch(API_BASE_URL+'/admin-workspace/'+path,{signal:controller.signal}).then(async r=>{const data=await r.json();if(!r.ok)throw Error(data.message||'Unable to load ERP data.');return data;})
      .then(data=>setState({data,loading:false,error:''})).catch(e=>{if(e.name!=='AbortError')setState({data:null,loading:false,error:e.message});});
    return()=>controller.abort();
  },[path,refresh]);return state;
}
export const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
export const money=value=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(Number(value)||0);
export const number=value=>new Intl.NumberFormat('en-IN',{maximumFractionDigits:2}).format(Number(value)||0);
