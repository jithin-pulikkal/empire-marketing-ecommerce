import React from 'react';
import {Navigate,useLocation} from 'react-router-dom';
import {useAdmin} from '../context/AdminContext';
export default function AdminRoute({children}){const {authenticated,loading}=useAdmin();const location=useLocation();if(loading)return <p role="status">Checking session?</p>;return authenticated?children:<Navigate to="/admin" replace state={{from:location.pathname}}/>;}
