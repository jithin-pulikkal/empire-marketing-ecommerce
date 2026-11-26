export function sellingPrice(product) {
  if (!product) return null;
  const candidates = [product.Retail, product.retail, product.MOP];
  for (const val of candidates) {
    if (val !== null && val !== undefined && val !== '') {
      const price = Number(val);
      if (Number.isFinite(price) && price > 0) return price;
    }
  }
  return null;
}

export function discountedMrp(product) {
  if (!product) return null;
  const current = sellingPrice(product);
  const mrp = Number(product.MRP);
  return current !== null && Number.isFinite(mrp) && mrp > current ? mrp : null;
}
