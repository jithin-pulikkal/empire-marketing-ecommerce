import React,{useState} from 'react';
import {Link} from 'react-router-dom';
import {ResponsiveContainer,LineChart,Line,XAxis,YAxis,Tooltip,CartesianGrid,Legend} from 'recharts';
import {RefreshCw,ShoppingBag,Wallet,RotateCcw,Package,Users,BarChart3} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import useAdminData,{today,money,number} from './useAdminData';

export default function Overview(){
  const [from,setFrom]=useState(today().slice(0,7)+'-01'),[to,setTo]=useState(today()),[refresh,setRefresh]=useState(0);
  const {data,loading,error}=useAdminData('overview?'+new URLSearchParams({from,to}),refresh);
  const days=new Map();if(data){for(const r of data.salesTrend)days.set(r.Day,{day:r.Day,sales:r.Sales,returns:0});for(const r of data.returnTrend){const d=days.get(r.Day)||{day:r.Day,sales:0,returns:0};d.returns=r.Returns;days.set(r.Day,d);}}
  const trend=[...days.values()].sort((a,b)=>a.day.localeCompare(b.day)).map(d=>({...d,net:d.sales-d.returns}));
  const cards=data?[
    ['Total sales',money(data.sales.Sales),`${number(data.sales.Invoices)} ERP invoices`,ShoppingBag],
    ['Sales less returns',money(data.sales.Sales-data.returns.ReturnAmount),'Invoice totals less return totals',Wallet],
    ['Returns',money(data.returns.ReturnAmount),`${number(data.returns.Returns)} return documents`,RotateCcw],
    ['Average invoice',money(data.sales.Invoices?data.sales.Sales/data.sales.Invoices:0),'Selected date range',BarChart3],
    ['Buying customers',number(data.sales.Buyers),'Distinct customer ledgers in period',Users],
    ['ERP orders',number(data.orders),'Custom orders in period',ShoppingBag],
    ['Positive stock balance',number(data.inventory.Stock),'All products and locations · current',Package],
    ['Out of stock',number(data.inventory.OutOfStock),`${number(data.inventory.LowStock)} below reorder level · current`,Package]
  ]:[];
  return <AdminLayout title="Business dashboard"><div className="workspace-heading"><div><h1>Business dashboard</h1><p>Sales, customers and inventory from your ERP.</p></div><div className="workspace-filters"><label>From<input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label>To<input type="date" value={to} min={from} onChange={e=>setTo(e.target.value)}/></label><button aria-label="Refresh dashboard" disabled={loading} onClick={()=>setRefresh(n=>n+1)}><RefreshCw size={18}/></button></div></div>
    {error&&<div role="alert" className="workspace-notice">{error}</div>}{loading&&<p role="status">Loading ERP reports…</p>}
    {data&&<><div className="workspace-metrics">{cards.map(([label,value,note,Icon],i)=><article className={'workspace-metric accent-'+i%4} key={label}><span className="metric-icon"><Icon size={20}/></span><span>{label}</span><strong>{value}</strong><small>{note}</small></article>)}</div>
      <div className="workspace-notice">These are ERP business totals across all locations, not website-only sales. Visitor counts, conversion rates, reviews and shipment status breakdowns are not available.</div>
      <div className="workspace-chart-row"><section className="workspace-panel"><h2>Sales trend</h2><p>Invoice totals, returns and their difference by day</p>{trend.length?<ResponsiveContainer width="100%" height={300}><LineChart data={trend}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="day" tickFormatter={v=>v.slice(5)}/><YAxis width={70} tickFormatter={v=>number(v)}/><Tooltip formatter={money}/><Legend/><Line dataKey="sales" name="Sales" stroke="#0891b2" dot={false}/><Line dataKey="net" name="Sales less returns" stroke="#059669" dot={false}/><Line dataKey="returns" name="Returns" stroke="#d97706" dot={false}/></LineChart></ResponsiveContainer>:<div className="workspace-empty">No transactions in this date range.</div>}</section>
      <section className="workspace-panel"><h2>Catalog health</h2>{[['Total products',data.inventory.Products],['ERP active',data.inventory.ActiveProducts],['Out of stock',data.inventory.OutOfStock],['Below reorder level',data.inventory.LowStock]].map(([k,v])=><div className="workspace-stat" key={k}><span>{k}</span><strong>{number(v)}</strong></div>)}<Link className="workspace-button" to="/admin-workspace/products">View products</Link><p>Stock is current, not a historical snapshot. Reservation deductions are not mapped.</p></section></div>
      <div className="workspace-two-col"><Ranking title="Top products" rows={data.topProducts} name="Product"/><Ranking title="Top customers" rows={data.topCustomers} name="Customer"/></div>
      <section className="workspace-panel"><div className="workspace-heading"><h2>Recent sales invoices</h2><Link to="/admin-workspace/sales">View all</Link></div><div className="workspace-table-scroll"><table><thead><tr>{['Invoice','Date','Customer','Amount','ERP delivery code'].map(v=><th key={v}>{v}</th>)}</tr></thead><tbody>{data.recent.map((r,i)=><tr key={i}><td>{r.InvoiceNo||r.EntryNo}</td><td>{r.Date}</td><td>{r.Customer||'—'}</td><td>{money(r.Amount)}</td><td>{r.ERPStatus??'—'}</td></tr>)}</tbody></table>{!data.recent.length&&<div className="workspace-empty">No invoices in this period.</div>}</div></section>

    </>}
  </AdminLayout>;
}
function Ranking({title,rows,name}){return <section className="workspace-panel"><h2>{title}</h2><p>By ERP sales amount in the selected period</p>{rows.length?rows.map((r,i)=><div className="workspace-stat" key={i}><span>{r[name]||'Unnamed record'}</span><strong>{money(r.Amount)}</strong></div>):<div className="workspace-empty">No matching sales.</div>}</section>;}
