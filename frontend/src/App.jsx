import ApiCapability from './components/ApiCapability';
import ImageLibrary from './pages/ImageLibrary';
import MaintenanceGate from './components/MaintenanceGate';
import SiteFrame from './components/SiteFrame';
import AdminRoute from './routes/AdminRoute';
import Login from './pages/Login';
import Home from './pages/Home';
import Signup from './pages/Signup';
import Otp from './pages/Otp';
import Categories from './pages/Categories';
import Items from './pages/Items';
import AllProducts from './pages/AllProducts';
import About from './pages/About';
import Cart from './pages/Cart';
import OrderList from './pages/OrderList';
import AddressChange from './pages/AddressChange';
import ContactUs from './pages/ContactUs';
import TermsAndConditions from './pages/TermsAndConditions';
import PrivacyPolicy from './pages/PrivacyPolicy';
import Admin from './pages/Admin';
import Poster from './pages/Poster';
import ImageUpload from './pages/ImageUpload';
import CategoryUpload from './pages/CategoryUpload';
import AdminDashboard from './pages/AdminDashboard';
import ImageCropUpload from './components/ImageCropUpload';
import ProductDetail from './pages/ProductDetail';
import ProductListing from './pages/ProductListing';
import ProfilePage from './pages/ProfilePage';
import Address from './pages/Address';
import OrderPlaced from './components/OrderPlaced';
import Billing from './pages/Billing';
import AddAddress from './components/AddAddress';
import PrivateRoute from './routes/PrivateRoute';
import PublicRoute from './routes/PublicRoute';
import AccountPage from './pages/AccountPage';
import Receipt from './pages/Receipt';
import Wishlist from './pages/Wishlist';
import HomeEdit from './pages/HomeEdit';
import VideoLinks from './pages/VideoLinks';
import AdminRecords from './pages/admin/Records';
import Reports from './pages/admin/Reports';
import {BrowserRouter,Routes,Route,Navigate,Link} from 'react-router-dom';

export default function App(){return <BrowserRouter><MaintenanceGate><SiteFrame><Routes>
<Route path="/" element={<Home/>}/>
<Route path="/home" element={<Home/>}/>
<Route path="/admin" element={<Admin/>}/>
<Route path="/login" element={<PublicRoute><Login/></PublicRoute>}/>
<Route path="/signup" element={<PublicRoute><Signup/></PublicRoute>}/>
<Route path="/otp" element={<Otp/>}/>
<Route path="/categories" element={<Categories/>}/>
<Route path="/fullimage/:itemId/:ID/:customerType" element={<ProductDetail/>}/>
<Route path="/items" element={<Items/>}/>
<Route path="/allproducts" element={<AllProducts/>}/>
<Route path="/search" element={<ProductListing/>}/>
<Route path="/pls" element={<ProductListing/>}/>
<Route path="/cart" element={<PrivateRoute><Cart/></PrivateRoute>}/>
<Route path="/wishlist" element={<PrivateRoute><Wishlist/></PrivateRoute>}/>
<Route path="/orderlist" element={<PrivateRoute><OrderList/></PrivateRoute>}/>
<Route path="/address" element={<PrivateRoute><AddressChange/></PrivateRoute>}/>
<Route path="/about" element={<About/>}/>
<Route path="/contact" element={<ContactUs/>}/>
<Route path="/termsandconditions" element={<TermsAndConditions/>}/>
<Route path="/privacypolicy" element={<PrivacyPolicy/>}/>
<Route path="/admin-dashboard" element={<AdminRoute><AdminDashboard/></AdminRoute>}/>
<Route path="/admin-workspace/:module" element={<AdminRoute><AdminRecords/></AdminRoute>}/>
<Route path="/admin-reports" element={<AdminRoute><Reports/></AdminRoute>}/>
<Route path="/image" element={<AdminRoute><ImageUpload/></AdminRoute>}/>
<Route path="/poster" element={<AdminRoute><Poster/></AdminRoute>}/>
<Route path="/catimage" element={<AdminRoute><CategoryUpload/></AdminRoute>}/>
<Route path="/image-library" element={<AdminRoute><ImageLibrary/></AdminRoute>}/>
<Route path="/crop" element={<AdminRoute><ImageCropUpload/></AdminRoute>}/>
<Route path="/profile" element={<PrivateRoute><ProfilePage/></PrivateRoute>}/>
<Route path="/acc" element={<PrivateRoute><AccountPage/></PrivateRoute>}/>
<Route path="/adrs" element={<PrivateRoute><Address/></PrivateRoute>}/>
<Route path="/orp" element={<PrivateRoute><OrderPlaced/></PrivateRoute>}/>
<Route path="/bills" element={<PrivateRoute><Billing/></PrivateRoute>}/>
<Route path="/receipt" element={<PrivateRoute><Receipt/></PrivateRoute>}/>
<Route path="/adad" element={<PrivateRoute><AddAddress/></PrivateRoute>}/>
<Route path="/admin-products" element={<Navigate to="/admin-workspace/products" replace/>}/>
<Route path="/admin-categories" element={<Navigate to="/admin-workspace/categories" replace/>}/>
<Route path="/pds" element={<Navigate to="/allproducts" replace/>}/>
<Route path="/homeedit" element={<AdminRoute><ApiCapability name="homepageSelection"><HomeEdit/></ApiCapability></AdminRoute>}/>
<Route path="/videolink" element={<AdminRoute><ApiCapability name="productVideos"><VideoLinks/></ApiCapability></AdminRoute>}/>
<Route path="*" element={<main className="wrap" style={{padding:"64px 0"}}><h1>Page not found</h1><p>This page is no longer available.</p><Link to="/">Go to the store</Link> ? <Link to="/admin-dashboard">Business dashboard</Link></main>}/>
</Routes></SiteFrame></MaintenanceGate></BrowserRouter>;}
