const test=require('node:test');
const assert=require('node:assert/strict');
const express=require('express');
const {options}=require('../controllers/adminWorkspaceController');

test('workspace validates real date ranges and bounded query inputs',()=>{
  assert.equal(options({from:'2026-11-01',to:'2026-11-21',page:'2'}).page,2);
  for(const query of [{from:'2026-02-30'},{from:'2026-12-01',to:'2026-11-01'},{page:'-1'},{page:'1.5'},{search:{}},{search:'x'.repeat(201)},{status:'; DROP TABLE Stock'}])assert.throws(()=>options(query),e=>e.status===400);
});
test('ERP workspace requires administrator authentication for every read and write',async()=>{
  const app=express();app.use('/workspace',require('../routes/adminWorkspace'));
  const server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));
  try{for(const [method,path] of [['GET','overview'],['GET','records/customers'],['GET','records/sales'],['POST','records/products'],['DELETE','records/customers']]){
    const response=await fetch(`http://127.0.0.1:${server.address().port}/workspace/${path}`,{method});assert.equal(response.status,401);
  }}finally{await new Promise(resolve=>server.close(resolve));}
});

test('an authenticated admin can read workspace reports but cannot mutate them',async()=>{
  const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto');
  const model=require('../models/adminWorkspace');const original=model.overview;
  const envKeys=['NODE_ENV','ADMIN_SESSION_DIR','ADMIN_USERNAME','ADMIN_PASSWORD_HASH'];
  const saved=Object.fromEntries(envKeys.map(k=>[k,process.env[k]]));
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'empire-workspace-test-'));
  const salt=crypto.randomBytes(16).toString('hex'),password=crypto.randomBytes(24).toString('hex');
  Object.assign(process.env,{NODE_ENV:'development',ADMIN_SESSION_DIR:dir,ADMIN_USERNAME:'workspace-test',ADMIN_PASSWORD_HASH:salt+':'+crypto.scryptSync(password,salt,64).toString('hex')});
  model.overview=async()=>({verified:true});
  const app=express();app.use(express.json());require('../../server-shared/admin-auth').installAuth(app);app.use('/workspace',require('../routes/adminWorkspace'));
  const server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));
  const base=`http://127.0.0.1:${server.address().port}`;
  try{
    const login=await fetch(base+'/admin/login',{method:'POST',headers:{Origin:'http://localhost:3000','Content-Type':'application/json'},body:JSON.stringify({username:'workspace-test',password})});
    assert.equal(login.status,200);const Cookie=login.headers.get('set-cookie').split(';')[0];
    const read=await fetch(base+'/workspace/overview?from=2026-11-01&to=2026-11-21',{headers:{Cookie}});
    assert.equal(read.status,200);assert.deepEqual(await read.json(),{verified:true});
    assert.equal((await fetch(base+'/workspace/records/products',{method:'POST',headers:{Cookie}})).status,405);
  }finally{await new Promise(resolve=>server.close(resolve));model.overview=original;for(const k of envKeys){if(saved[k]===undefined)delete process.env[k];else process.env[k]=saved[k];}fs.rmSync(dir,{recursive:true,force:true});}
});
