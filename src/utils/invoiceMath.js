/**
 * Shared invoice calculation helper (single source of truth).
 *
 * Subtotal    = Quantity × Unit Price
 * Tax Amount  = Subtotal × Tax Rate / 100
 * Grand Total = Subtotal + Tax Amount - Discount
 */
export function calculateInvoiceTotals({ quantity = 1, unitPrice = 0, taxRate = 5, discount = 0 }) {
  const qty = Math.max(0, Number(quantity) || 0)
  const price = Math.max(0, Number(unitPrice) || 0)
  const rate = Math.max(0, Number(taxRate) || 0)
  const disc = Math.max(0, Number(discount) || 0)

  const subtotal = qty * price
  const taxAmount = (subtotal * rate) / 100
  const grandTotal = Math.max(0, subtotal + taxAmount - disc)

  return {
    quantity: qty,
    unitPrice: price,
    taxRate: rate,
    discount: disc,
    subtotal: Math.round(subtotal * 100) / 100,
    taxAmount: Math.round(taxAmount * 100) / 100,
    grandTotal: Math.round(grandTotal * 100) / 100,
  }
}
