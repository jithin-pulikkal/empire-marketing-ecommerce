const router=require('express').Router();
const {requireAdmin}=require('../../server-shared/admin-auth');
const controller=require('../controllers/adminWorkspaceController');
router.use(requireAdmin);
router.get('/overview',controller.overview);
router.get('/records/:module',controller.list);
router.use((req,res)=>res.status(405).json({message:'This workspace supports read-only ERP reports.'}));
module.exports=router;
