const model = require('../models/adminWorkspace');
function options(query) {
  const today = new Date().toLocaleDateString('en-CA', {timeZone: 'Asia/Kolkata'});
  const from = query.from || today.slice(0,7) + '-01', to = query.to || today;
  const valid = value => typeof value === 'string' && /^20\d{2}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
  const page = query.page === undefined ? 1 : Number(query.page), search = query.search || '';
  if (!valid(from) || !valid(to) || from > to || !Number.isInteger(page) || page < 1 || page > 100000 || typeof search !== 'string' || search.length > 200) throw Object.assign(Error('Use a valid date range, page and search of up to 200 characters.'), {status:400});
  const status=query.status || 'all';
  if(!['all','active','inactive','out','low'].includes(status))throw Object.assign(Error('Invalid status filter.'),{status:400});
  return {from,to,page,search,status};
}
exports.overview = async (req,res,next) => {try {res.set('Cache-Control','no-store').json(await model.overview(options(req.query)));}catch(e){if(e.status)return res.status(e.status).json({message:e.message});next(e);}};
exports.list = async (req,res,next) => {try {const data=await model.list(req.params.module,options(req.query));if(!data)return res.status(404).json({message:'This module has no verified ERP mapping.'});res.set('Cache-Control','no-store').json(data);}catch(e){if(e.status)return res.status(e.status).json({message:e.message});next(e);}};
exports.options=options;
