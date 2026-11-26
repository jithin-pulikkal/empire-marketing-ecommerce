export const modules = {
  products:{title:'Product management',description:'All ERP price fields and stock across all locations.',columns:['ID','Name','Category','BrandCode','Stock.Mrp','Stock.Retail','Stock.WsRate','Stock.SpRetail','Stock.Branch','Stock.Prate','Stock.SRate','Stock.RealPrate','Product.mrp','Product.retail','Product.wsrate','Product.sprate','Product.branch','Product.prRate','Product.pr_Prate','Product.pr_rprate','Stock','Active'],note:'Stock price columns show the latest in-stock batch, or latest batch when none are in stock. Product price columns show the product master. Zero values are shown as stored; a dash means no record. Scroll horizontally to see all prices.'},
  categories:{title:'Categories',description:'Browse category records and manage category images.',columns:['ID','Name','Description','Products','Active'],grid:true,note:'The verified data supports a category list. A four-level parent hierarchy is not mapped.'},
  brands:{title:'Brands',description:'Brand codes referenced by your ERP products.',columns:['ID','Products'],grid:true,note:'These are ERP brand codes. Brand names, logos and status have no verified lookup in this database.'},
  colors:{title:'Colors',description:'Color codes used by stock records.',columns:['ID','Products','Stock'],grid:true,note:'The ERP provides color codes but no verified names or hex values. Color swatches are unavailable.'},
  units:{title:'Units',description:'Units registered in the ERP.',columns:['ID','Name','Description','Products','Active'],grid:true,note:'Unit conversions remain managed in ERP; no conversion or unit records are modified here.'},
  featured:{title:'Featured products',description:'Products marked BestSeller or NewArrivals in ERP.',columns:['ID','Name','BestSeller','NewArrivals','Active'],note:'These are ERP flags, not an independently configured website featured collection.'},
  customers:{title:'Customers',description:'Customer-classified ledgers and ledgers with recorded sales.',columns:['ID','Name','Email','Phone','Active','Joined','LedgerGroup','Invoices'],note:'ERP customer records are not website user accounts. Visitor and registration analytics are unavailable.'},
  orders:{title:'Orders',description:'Custom orders recorded in the ERP.',columns:['ID','OrderNo','Date','Customer','Lines'],dates:true,note:'CustomOrder does not provide verified payment, shipment or fulfillment status fields. No statuses are inferred from invoices.'},
  sales:{title:'Sales invoices',description:'Posted ERP sales, separate from website orders.',columns:['ID','InvoiceNo','Date','Customer','Amount','Balance','ERPStatus','TrackingID'],dates:true,note:'ERPStatus is the original delivery code. Packed, shipped and delivered labels require a verified mapping.'},
  returns:{title:'Sales returns',description:'Return documents recorded in ERP.',columns:['ID','InvoiceNo','Date','Customer','Amount','CreditNoteNo','CreditNoteAmount'],dates:true,note:'Posted return documents are not website return requests or proof that a cash refund was completed.'},
  offers:{title:'Timed offers',description:'Existing ERP offer records and dates.',columns:['ID','Product','OfferStyle','ERPType','TimeOffer','StartDate','EndDate','OfferRate','OfferPer','BuyQty','GetQty'],note:'ERP offer fields are shown as stored. Website scheduling and checkout application are not enabled.'},
  coupons:{title:'Coupons',description:'Coupons issued by the ERP promotion system.',columns:['ID','CouponNo','CustomerName','Issued','Expiry','CouponStatus'],note:'These are ERP promotion coupons. Website redemption is not enabled.'},
  refunds:{title:'Refunds',unavailable:'The ERP has sales returns and credit notes, but no verified refund-request, fee or settlement mapping. Use Sales returns to inspect the accounting documents.'},
  keywords:{title:'Keywords',unavailable:'No verified website keyword field or keyword registry is available.'},
  videos:{title:'Short videos',unavailable:'No verified storage for product videos is available in this integration.'},
  testimonials:{title:'Testimonials',unavailable:'No testimonial records are available in the ERP integration. Sample customer quotes are not used.'},
  blogs:{title:'Blogs',unavailable:'No blog content storage is available in the ERP integration.'},
  reviews:{title:'Ratings and reviews',unavailable:'No verified product ratings or customer review records are available.'},
  flash:{title:'Flash deals',unavailable:'ERP offers are available under Timed offers. A separate flash-deal workflow is not mapped.'},
  visitors:{title:'Website reports',unavailable:'Visitor tracking, conversion events and website analytics have not been implemented. ERP sales are available in Reports and analysis.'},
  enquiries:{title:'WhatsApp enquiries',unavailable:'No enquiry or conversion-tracking records are available in the ERP integration.'},
  settings:{title:'Settings',unavailable:'This workspace uses existing admin authentication and ERP configuration. Store settings, payment settings and role editing are not enabled here.'},
};

export const navigation = [
  ['Product management',[['Products','products'],['Categories','categories'],['Brands','brands'],['Colors','colors'],['Units','units'],['Keywords','keywords'],['Featured products','featured']]],
  ['Order management',[['Orders','orders'],['Sales invoices','sales'],['Refunds','refunds'],['Returns','returns'],['WhatsApp enquiry','enquiries']]],
  ['Store contents',[['Gallery','/image-library'],['Product images','/image'],['Category images','/catimage'],['Short videos','videos'],['Testimonials','testimonials'],['Blogs','blogs'],['Homepage banners','/poster'],['Image studio','/crop']]],
  ['Offers',[['Timed offers','offers'],['Flash deals','flash'],['Lead banners','/poster'],['Coupons','coupons']]]
];
export const modulePath = value => value.startsWith('/') ? value : '/admin-workspace/' + value;
