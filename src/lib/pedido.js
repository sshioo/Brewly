export const MAX_POR_PRODUCTO = 99

// El pedido guarda solo cantidades: nombres y precios salen siempre de la carta actual.
export function getOrderLines(cart, products) {
  return products
    .filter((product) => product.isAvailable && cart[product.id] > 0)
    .map((product) => ({
      product,
      quantity: cart[product.id],
      totalCents: product.priceCents * cart[product.id],
    }))
}

export function setQuantity(cart, productId, quantity) {
  const next = { ...cart }
  if (quantity > 0) next[productId] = Math.min(quantity, MAX_POR_PRODUCTO)
  else delete next[productId]
  return next
}

export function getOrderMessage({ venueName, lines, name, note, formatPrice }) {
  const total = lines.reduce((sum, line) => sum + line.totalCents, 0)
  const extra = [name?.trim() && `Nombre: ${name.trim()}`, note?.trim() && `Nota: ${note.trim()}`].filter(Boolean)
  return [
    `Hola, quiero hacer un pedido en *${venueName}*:`,
    '',
    ...lines.map((line) => `${line.quantity} x ${line.product.name}: ${formatPrice(line.totalCents)}`),
    '',
    `*Total: ${formatPrice(total)}*`,
    ...(extra.length ? ['', ...extra] : []),
  ].join('\n')
}
