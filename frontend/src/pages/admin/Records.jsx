import React,{useEffect,useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {Search,RefreshCw,LayoutGrid,List,Download,Eye,Package,Info} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import {API_BASE_URL} from '../../services/apiConfig';
import {modules} from './modules';
import useAdminData,{today,money} from './useAdminData';

const label=value=>/^(Stock|Product)\./.test(value)?value:value.replace(/([a-z])([A-Z])/g,'$1 $2').replace('ID','ID');
const display=(key,value)=>/^(Stock|Product)\./.test(key)?(value==null?'?':money(value)):['MRP','Retail'].includes(key)&&(value==null||!Number.isFinite(Number(value))||Number(value)<=0)?'Not set':value===null||value===undefined||value===''?'—':['Amount','Balance','Retail','MRP','OfferRate','CreditNoteAmount'].includes(key)?money(value):key==='Active'?(Number(value)===1?'Active':'Inactive'):String(value);
function csvValue(value){let text=String(value??'');if(/^[=+@\-\t\r]/.test(text))text="'"+text;return '"'+text.replaceAll('"','""')+'"';}
export default function Records(){const {module}=useParams();return <RecordView key={module} module={module}/>;}
function RecordView({module}){
  const config=modules[module]||{title:'Module unavailable',unavailable:'This view has no verified ERP mapping.'};
  const [search,setSearch]=useState(''),[query,setQuery]=useState(''),[status,setStatus]=useState('all'),[page,setPage]=useState(1),[refresh,setRefresh]=useState(0),[selected,setSelected]=useState(null);
  const [view,setView]=useState(config.grid?'grid':'list'),[from,setFrom]=useState(today().slice(0,7)+'-01'),[to,setTo]=useState(today());
  useEffect(()=>{const timer=setTimeout(()=>{setQuery(search);setPage(1);},300);return()=>clearTimeout(timer);},[search]);
  const params=new URLSearchParams({search:query,page,from,to,status});
  const {data,loading,error}=useAdminData(config.unavailable?null:'records/'+module+'?'+params,refresh);
  useEffect(()=>setSelected(null),[query,status,from,to,page]);
  function exportPage(){const columns=config.columns;const lines=[columns.map(csvValue).join(','),...data.rows.map(row=>columns.map(k=>csvValue(row[k])).join(','))];const url=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=module+'-page-'+page+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  const tabs=module==='products'?[['all','All products'],['active','Active'],['inactive','Inactive'],['out','Out of stock'],['low','Low stock']]:module==='customers'?[['all','All customers'],['active','Active'],['inactive','Inactive']]:[];
  return <AdminLayout title={config.title}><div className="workspace-heading"><div><h1>{config.title}</h1><p>{config.description}</p></div>{!config.unavailable&&<div className="workspace-actions"><button disabled={!data?.rows.length||loading} onClick={exportPage}><Download size={16}/>Export page CSV</button><button aria-label="Refresh records" disabled={loading} onClick={()=>setRefresh(n=>n+1)}><RefreshCw size={17}/></button></div>}</div>
    {config.unavailable?<section className="workspace-panel workspace-empty"><Info size={32}/><h2>Not available in the current integration</h2><p>{config.unavailable}</p><Link to="/admin-dashboard">Back to dashboard</Link></section>:<>
      {data&&<div className="workspace-metrics">{Object.entries(data.summary||{}).map(([key,value],i)=><article className={'workspace-metric accent-'+i%4} key={key}><span className="metric-icon"><Package size={20}/></span><span>{label(key)}</span><strong>{key.includes('Amount')?money(value):Number(value||0).toLocaleString('en-IN')}</strong><small>Matching ERP records</small></article>)}</div>}
      <div className="workspace-notice">{config.note} Changes to ERP business data remain read-only.</div>
      <div className="workspace-filters"><label className="workspace-search"><Search size={17}/><input aria-label={'Search '+config.title} placeholder="Search by name, ID or reference" value={search} onChange={e=>setSearch(e.target.value)} maxLength={200}/></label>
        {config.dates&&<><label>From<input type="date" value={from} onChange={e=>{setFrom(e.target.value);setPage(1);}}/></label><label>To<input type="date" value={to} min={from} onChange={e=>{setTo(e.target.value);setPage(1);}}/></label></>}
        <div className="workspace-view-toggle"><button aria-label="Grid view" aria-pressed={view==='grid'} onClick={()=>setView('grid')}><LayoutGrid size={18}/></button><button aria-label="List view" aria-pressed={view==='list'} onClick={()=>setView('list')}><List size={18}/></button></div>
      </div>
      {!!tabs.length&&<div className="workspace-tabs" role="group" aria-label="Record filters">{tabs.map(([key,title])=><button key={key} aria-pressed={status===key} className={status===key?'selected':''} onClick={()=>{setStatus(key);setPage(1);setSelected(null);}}>{title}</button>)}</div>}
      {error&&<p role="alert" className="workspace-notice">{error}</p>}{loading&&<p role="status">Loading {config.title.toLowerCase()}…</p>}
      {data&&!loading&&<><p className="workspace-result-count" role="status">{data.total.toLocaleString('en-IN')} matching records</p>
        {!data.rows.length?<section className="workspace-panel workspace-empty"><Package size={32}/><h2>No records found</h2><p>{query?'Try another search.':config.dates?'No ERP records in this date range.':'This ERP source currently has no matching records.'}</p></section>:
          view==='grid'?<div className="workspace-record-grid">{data.rows.map((r,i)=><article className="workspace-record-card" key={i}><span className="record-icon"><Package size={22}/></span><div><h2>{r.Name||r.Product||r.Customer||r.CouponNo||'ERP code '+r.ID}</h2><small>#{r.ID}</small><dl>{config.columns.filter(k=>!['ID','Name'].includes(k)).slice(0,5).map(k=><React.Fragment key={k}><dt>{label(k)}</dt><dd>{display(k,r[k])}</dd></React.Fragment>)}</dl></div><button aria-label={'View record '+r.ID} onClick={()=>setSelected(r)}><Eye size={17}/></button></article>)}</div>:
          <section className="workspace-panel workspace-table-scroll"><table><thead><tr>{config.columns.map(k=><th key={k}>{label(k)}</th>)}<th>Details</th></tr></thead><tbody>{data.rows.map((r,i)=><tr key={i}>{config.columns.map(k=><td key={k}>{display(k,r[k])}</td>)}<td><button aria-label={'View record '+r.ID} onClick={()=>setSelected(r)}><Eye size={17}/></button></td></tr>)}</tbody></table></section>}
        <div className="workspace-pagination"><button disabled={page<=1} onClick={()=>{setPage(n=>n-1);setSelected(null);}}>Previous</button><span>Page {page} of {Math.max(1,Math.ceil(data.total/50))}</span><button disabled={page*50>=data.total} onClick={()=>{setPage(n=>n+1);setSelected(null);}}>Next</button></div>
      </>}
      {selected&&<section className="workspace-panel" aria-label="Selected record details"><div className="workspace-heading"><h2>{selected.Name||'Record #'+selected.ID}</h2><button onClick={()=>setSelected(null)}>Close details</button></div>
        {module==='products'&&<img className="workspace-product-image" src={API_BASE_URL+'/catalog/products/'+selected.ID+'/image'} alt={selected.Name}/>}
        <dl className="workspace-detail-grid">{Object.entries(selected).map(([k,v])=><React.Fragment key={k}><dt>{label(k)}</dt><dd>{display(k,v)}</dd></React.Fragment>)}</dl>
        {module==='products'&&<Link className="workspace-button" to="/image" state={{categoryId:selected.CategoryID,productId:selected.ID}}>Manage product images</Link>}
        {module==='categories'&&<Link className="workspace-button" to="/catimage" state={{categoryId:selected.ID}}>Manage category image</Link>}
      </section>}
    </>}
  </AdminLayout>;
}
