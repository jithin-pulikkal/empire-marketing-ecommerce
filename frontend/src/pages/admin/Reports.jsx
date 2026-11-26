import React from 'react';
import {Link} from 'react-router-dom';
import {FileText} from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';

const reports=[['Sales invoices','sales','Search invoices, filter dates and export the displayed records.'],['Inventory','products','Review stock, retail prices and reorder levels.'],['Customers','customers','Browse customer ledgers and purchase counts.'],['Orders','orders','Inspect custom orders recorded in the ERP.'],['Sales returns','returns','Review return documents and credit-note references.']];
export default function Reports(){return <AdminLayout title="Reports"><div className="workspace-heading"><div><h1>Business reports</h1><p>Choose a report. Summary metrics and charts are on the business dashboard.</p></div><Link className="workspace-button" to="/admin-dashboard">Business dashboard</Link></div><div className="workspace-record-grid">{reports.map(([title,module,description])=><Link className="workspace-record-card" key={module} to={'/admin-workspace/'+module}><span className="record-icon"><FileText size={22}/></span><div><h2>{title}</h2><p>{description}</p></div></Link>)}</div></AdminLayout>;}
