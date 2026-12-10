import test from "node:test";
import assert from "node:assert/strict";
import { publicAvailability, sortProductsByPrice } from "../src/lib/catalog.js";

test("availability subtracts reservations across active known balances", () => {
  assert.deepEqual(
    publicAvailability([
      { quantity: 10, reservedQuantity: 3, status: "IN_STOCK" },
      { quantity: 4, reservedQuantity: 1, status: "LOW_STOCK" },
    ]),
    { available: 10, state: "LOW_STOCK" },
  );
});

test("fully reserved and unknown quantities do not create available stock", () => {
  assert.deepEqual(
    publicAvailability([
      { quantity: 5, reservedQuantity: 5, status: "IN_STOCK" },
      { quantity: null, reservedQuantity: 0, status: "UNKNOWN" },
    ]),
    { available: 0, state: "OUT_OF_STOCK" },
  );
});

test("price ascending sorts globally and keeps inquiry-only products last", () => {
  const products = [
    { id: "unknown", price: { amount: null } },
    { id: "expensive", price: { amount: 900 } },
    { id: "cheap", price: { amount: 100 } },
  ];
  assert.deepEqual(sortProductsByPrice(products, "asc").map((p) => p.id), ["cheap", "expensive", "unknown"]);
});

test("price descending sorts globally and keeps inquiry-only products last", () => {
  const products = [
    { id: "unknown", price: { amount: null } },
    { id: "cheap", price: { amount: 100 } },
    { id: "expensive", price: { amount: 900 } },
  ];
  assert.deepEqual(sortProductsByPrice(products, "desc").map((p) => p.id), ["expensive", "cheap", "unknown"]);
});
