import React,{useEffect,useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {LayoutDashboard,Package,ShoppingCart,Folder,Tag,Users,Star,BarChart3,Globe,Settings,LogOut,Menu,X,ChevronDown} from 'lucide-react';
import {useAdmin} from '../context/AdminContext';
import {navigation,modulePath} from '../pages/admin/modules';
import logo from '../assets/empire/logo.png';
import '../pages/admin/workspace.css';
const icons=[Package,ShoppingCart,Folder,Tag];
export default function AdminLayout({children,title='Dashboard'}){
  const {logout}=useAdmin(),navigate=useNavigate(),{pathname}=useLocation();
  const [menu,setMenu]=useState(false);
  useEffect(()=>{setMenu(false);},[pathname]);
  useEffect(()=>{const close=e=>{if(e.key==='Escape')setMenu(false);};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[]);
  const signOut=async()=>{try{await logout();navigate('/admin',{replace:true});}catch(e){window.alert(e.message);}};
  const item=(path,label,Icon)=> <Link key={path} to={path} className={pathname===path?'current':''} aria-current={pathname===path?'page':undefined}><Icon size={17}/>{label}</Link>;
  return <div className="admin-workspace"><aside className={'admin-sidebar '+(menu?'expanded':'')}>
    <Link className="empire-brand" to="/admin-dashboard"><img src={logo} alt=""/><span>EMPIRE<br/><small>MARKETING</small></span></Link>
    <button className="admin-close" aria-label="Close navigation" onClick={()=>setMenu(false)}><X size={18}/></button>
    <nav aria-label="Admin navigation">
      {item('/admin-dashboard','Dashboard',LayoutDashboard)}{item('/','My website',Globe)}
      {navigation.map(([label,children],i)=>{const Icon=icons[i];return <React.Fragment key={label}><details open={children.some(([,key])=>modulePath(key)===pathname)||undefined}>
        <summary><Icon size={17}/><span>{label}</span><ChevronDown size={14}/></summary>
        {children.map(([name,key])=><Link key={key+name} to={modulePath(key)} className={pathname===modulePath(key)?'current':''} aria-current={pathname===modulePath(key)?'page':undefined}>{name}</Link>)}
      </details>{i===0&&item('/admin-workspace/customers','Users / Customers',Users)}</React.Fragment>;})}
      {item('/admin-workspace/reviews','Ratings and reviews',Star)}
      {item('/admin-reports','Reports and analysis',BarChart3)}
      {item('/admin-workspace/visitors','Website reports',BarChart3)}
      {item('/admin-workspace/settings','Settings',Settings)}
    </nav><div className="admin-sidebar-bottom"><button onClick={signOut}><LogOut size={16}/>Sign out</button></div>
  </aside>{menu&&<button className="admin-scrim" aria-label="Close navigation" onClick={()=>setMenu(false)}/>}
  <div className="admin-main"><header className="admin-toolbar"><div><button className="admin-menu-toggle" aria-label="Open navigation" onClick={()=>setMenu(true)}><Menu size={21}/></button><span><small>Hello, Empire Marketing</small><strong>{title}</strong></span></div><div><span className="admin-mode">ERP workspace</span><time>{new Date().toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric'})}</time><button onClick={signOut} aria-label="Sign out"><LogOut size={17}/></button></div></header><main className="admin-content">{children}</main></div></div>;
}
