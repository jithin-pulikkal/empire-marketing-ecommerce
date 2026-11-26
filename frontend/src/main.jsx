import { AdminProvider } from './context/AdminContext';
import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import "./empire-theme.css";
import "./empire-pages.css";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
    <React.StrictMode>
        <AuthProvider>
            <AdminProvider><App /></AdminProvider>
        </AuthProvider>
    </React.StrictMode>
);
