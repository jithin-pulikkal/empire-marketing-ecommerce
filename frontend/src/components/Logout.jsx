import React from 'react';
import {LogOut} from 'lucide-react';
import {useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
export default function Logout({onCancel}){const {logout}=useAuth();const navigate=useNavigate();return <div className="empire-dialog-backdrop"><section className="empire-dialog" role="dialog" aria-modal="true" aria-labelledby="logout-title"><LogOut className="dialog-icon" size={32}/><h2 id="logout-title">Sign out of your account?</h2><p>You can sign in again whenever you are ready to continue shopping.</p><div className="dialog-actions"><button autoFocus onClick={onCancel}>Keep shopping</button><button className="primary" onClick={()=>{logout();navigate('/login',{replace:true})}}>Sign out</button></div></section></div>}
