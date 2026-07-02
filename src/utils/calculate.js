/**
 * Calculate amount, discount, and final amount for a water delivery.
 */
export function calculateBill(tankCapacity, pricePerThousand, discountPercent) {
  const amount = (tankCapacity / 1000) * pricePerThousand;
  const discount = amount * (discountPercent / 100);
  const finalAmount = amount - discount;

  return {
    amount: Math.round(amount * 100) / 100,
    discount: Math.round(discount * 100) / 100,
    final_amount: Math.round(finalAmount * 100) / 100,
  };
}
