import NavigationContext from '../context/NavigationContext';
import AdminLayout from './AdminLayout';
import React from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {ArrowLeft,ArrowUpRight,LogOut,Image,Layers,PanelsTopLeft,Video,LayoutDashboard,UserRound,MapPin,ShoppingBag,Heart} from 'lucide-react';
import Navbar from './Navbar';import Footer from './Footer';import {useAdmin} from '../context/AdminContext';
const pages={
 '/image-library':['Image library','Preview, replace, edit and restore your uploaded images.','admin'],
 '/admin-categories':['Categories','Browse ERP categories and manage their images.','admin'],
 '/profile':['Your profile','Your details, preferences and account access.','account'],
 '/acc':['Your account','Manage your details, delivery addresses and saved products.','account'],
 '/signup':['Create your account','A better way to shop for the products you need.','form'],
 '/adminsignup':['Create a customer account','Register customer details for the store.','form'],
 '/otp':['Verify your account','Enter your verification code to continue.','form'],
 '/categories':['Explore our categories','The right supplies for every kind of project.','catalog'],
 '/items':['Shop the collection','Find dependable supplies for your next project.','catalog'],
 '/allproducts':['The Empire collection','Everyday essentials. Exceptional value.','catalog'],
 '/pls':['Find your essentials','Browse, filter and discover the right product.','catalog'],
 '/search':['Search the collection','Find products by name, code or specification.','catalog'],
 '/cart':['Your shopping bag','Review your products before the next step.','checkout'],
 '/wishlist':['Your saved products','Keep your next project within reach.','catalog'],
 '/address':['Delivery details','Keep your delivery information up to date.','form'],
 '/adrs':['Choose a delivery address','Select where your order should arrive.','checkout'],
 '/adad':['Add a delivery address','Give your next order a destination.','form'],
 '/bills':['Billing & checkout','Review your information before submitting.','checkout'],
 '/orderlist':['Your orders','Review your order history and download reports.','report'],
 '/receipt':['Record a receipt','Enter payment details for your account.','form'],
 '/privacypolicy':['Privacy policy','How your information is handled.','legal'],
 '/termsandconditions':['Terms & conditions','The details behind your shopping experience.','legal'],
 '/orp':['Order confirmation','Your order summary.','checkout'],
 '/image':['Product photography','Upload clear, consistent images for your catalog.','admin'],
 '/catimage':['Category imagery','Give each collection a recognizable identity.','admin'],
 '/poster':['Promotional banners','Bring your latest campaigns into focus.','admin'],
 '/homeedit':['Featured collection','Choose the category shown on your homepage.','admin'],
 '/videolink':['Product videos','Help customers see your products in action.','admin'],
 '/crop':['Prepare a product image','Frame your image before uploading.','admin']
};
const adminLinks=[['/admin-dashboard','Overview',LayoutDashboard],['/image','Product images',Image],['/catimage','Category images',Layers],['/poster','Banners',PanelsTopLeft],['/homeedit','Homepage',Layers],['/videolink','Videos',Video]];
export default function SiteFrame({children}){const {pathname}=useLocation();const navigate=useNavigate();const {authenticated,logout}=useAdmin();const info=pages[pathname.toLowerCase()]||(pathname.startsWith('/fullimage/')?['Product details','Everything you need to make the right choice.','product']:null);if(!info)return children;const [title,subtitle,type]=info;const isAdmin=type==='admin';if(isAdmin&&!authenticated)return children;if(isAdmin)return <AdminLayout title={title}><div className={'empire-page type-admin page-'+pathname.slice(1)}><div className="page-heading"><div><span className="eyebrow">STORE MANAGEMENT</span><h1>{title}</h1><p>{subtitle}</p></div></div><div className="page-content"><NavigationContext.Provider value={true}>{children}</NavigationContext.Provider></div></div></AdminLayout>;const pageKey=pathname.toLowerCase().split('/')[1]==='adminsignup'?'signup':pathname.toLowerCase().split('/')[1];return <div className={'empire-page page-'+pageKey+' type-'+type}>{isAdmin?<header className="workspace-header"><Link to="/admin-dashboard"><LayoutDashboard size={20}/><b>EMPIRE</b><span>Admin workspace</span></Link><div><Link to="/">View store <ArrowUpRight size={15}/></Link><button onClick={()=>{logout();navigate('/admin',{replace:true});}}><LogOut size={16}/> Sign out</button></div></header>:<Navbar/>}<div className="page-container"><div className="page-breadcrumb"><Link to={isAdmin?'/admin-dashboard':'/'}>{isAdmin?'Workspace':'Home'}</Link><span>/</span><span>{title}</span></div><div className="page-heading"><div><span className="eyebrow">{isAdmin?'STORE MANAGEMENT':'EMPIRE MARKETING'}</span><h1>{title}</h1><p>{subtitle}</p></div><Link className="page-back" to={isAdmin?'/admin-dashboard':'/'}><ArrowLeft size={15}/>{isAdmin?'Overview':'Continue shopping'}</Link></div>{isAdmin&&<nav className="workspace-tabs" aria-label="Admin workspace navigation">{adminLinks.map(([url,label,Icon])=><Link key={url} className={url===pathname?'active':''} to={url} state={{cutitemId:'',categoryId:''}}><Icon size={16}/>{label}</Link>)}</nav>}<div className={type==='account'||type==='report'?'customer-workspace':''}>{type==='account'&&<nav className="workspace-tabs" aria-label="Account navigation">{[['/profile','Profile',UserRound],['/acc','Addresses & account',MapPin],['/orderlist','Orders',ShoppingBag],['/wishlist','Wishlist',Heart]].map(([url,label,Icon])=><Link aria-current={url===pathname?'page':undefined} className={url===pathname?'active':''} key={url} to={url}><Icon size={16}/>{label}</Link>)}</nav>}<div className="page-content"><NavigationContext.Provider value={true}>{children}</NavigationContext.Provider></div></div></div>{!isAdmin&&<Footer/>}</div>}
