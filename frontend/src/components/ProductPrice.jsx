import React from 'react';
import {sellingPrice, discountedMrp} from '../utils/pricing';

const format = value => new Intl.NumberFormat('en-IN', {style: 'currency', currency: 'INR', maximumFractionDigits: 2}).format(value);

export default function ProductPrice({product, className = ''}) {
  const retail = sellingPrice(product);
  const mrp = discountedMrp(product);

  if (retail === null || retail === undefined) {
    return <span className={`product-price text-slate-500 text-sm ${className}`}>Price on request</span>;
  }

  return (
    <span className={`product-price ${className}`}>
      <strong aria-label="Selling price">{format(retail)}</strong>
      {mrp !== null && mrp > retail && (
        <del aria-label="MRP" style={{marginLeft: '0.5rem', color: '#94a3b8', fontSize: '0.85em'}}>
          {format(mrp)}
        </del>
      )}
    </span>
  );
}
