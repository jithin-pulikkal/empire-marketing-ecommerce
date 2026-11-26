const path=require('path');require('dotenv').config({path:path.join(__dirname,'..','.env')});const sql=require('mssql');
const env=process.env;const server=env.DB_SERVER||env.DB_SERVER_IP||env.DB_SERVER_NAME;if(!server||!env.DB_USER||!env.DB_PASSWORD)throw Error('Database connection settings are required.');
const bool=(value,fallback)=>value===undefined?fallback:value.toLowerCase()==='true';let pool;
exports.connect=()=>pool||(pool=new sql.ConnectionPool({server,port:Number(env.DB_PORT||1433),database:env.DB_NAME||'EmpireMarketing',user:env.DB_USER,password:env.DB_PASSWORD,options:{encrypt:bool(env.DB_ENCRYPT,env.NODE_ENV==='production'),trustServerCertificate:bool(env.DB_TRUST_CERTIFICATE,false),enableArithAbort:true}}).connect().catch(error=>{pool=null;throw error}));exports.sql=sql;
