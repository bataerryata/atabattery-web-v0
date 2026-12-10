export type InventoryBalanceInput = { quantity: number | null; reservedQuantity: number; status: string };

export function publicAvailability(balances: InventoryBalanceInput[]) {
  const known = balances.filter((balance) => balance.quantity !== null);
  const available = known.reduce(
    (sum, balance) => sum + Math.max(0, (balance.quantity ?? 0) - balance.reservedQuantity),
    0,
  );
  const states = known.map((balance) => balance.status);

  if (available <= 0) return { available: 0, state: "OUT_OF_STOCK" as const };
  if (states.includes("LOW_STOCK")) return { available, state: "LOW_STOCK" as const };
  return { available, state: "IN_STOCK" as const };
}

export type PriceSortable = { price: { amount: number | null } };

export function sortProductsByPrice<T extends PriceSortable>(products: T[], direction: "asc" | "desc"): T[] {
  return [...products].sort((a, b) => {
    if (a.price.amount === null && b.price.amount === null) return 0;
    if (a.price.amount === null) return 1;
    if (b.price.amount === null) return -1;
    return direction === "asc"
      ? a.price.amount - b.price.amount
      : b.price.amount - a.price.amount;
  });
}
