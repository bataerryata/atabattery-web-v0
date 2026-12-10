import test, { after } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo, Socket } from "node:net";
import { app } from "../../src/app.js";
import { prisma } from "../../src/lib/prisma.js";

let baseUrl = "";
let server: ReturnType<typeof app.listen>;
const serverSockets = new Set<Socket>();

const suffix = Date.now().toString();
let brandId = "";
let categoryId = "";
let locationId = "";
let availableProductSlug = "";
let reservedProductSlug = "";
let unknownPriceProductSlug = "";
let makeId = "";
let modelId = "";

const setupPromise = (async () => {
  server = app.listen(0);
  server.on("connection", (socket) => {
    serverSockets.add(socket);
    socket.once("close", () => serverSockets.delete(socket));
  });
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${address.port}/api/v1`;

  const brand = await prisma.brand.create({
    data: { name: "Integration Brand", slug: `integration-brand-${suffix}`, status: "ACTIVE" },
  });
  brandId = brand.id;

  const category = await prisma.category.create({
    data: { name: "Integration Category", slug: `integration-category-${suffix}`, status: "ACTIVE" },
  });
  categoryId = category.id;

  const location = await prisma.inventoryLocation.create({
    data: { name: "Integration Warehouse", code: `IT-${suffix}`, isActive: true },
  });
  locationId = location.id;

  const available = await prisma.product.create({
    data: {
      brandId, categoryId, name: "Available Battery", slug: `available-battery-${suffix}`,
      sku: `IT-AVAILABLE-${suffix}`, status: "ACTIVE", isInquiryOnly: false, capacityAh: 60,
      prices: { create: { amount: 12500000n, status: "ACTIVE", validFrom: new Date(Date.now() - 86400000) } },
      balances: { create: { locationId, quantity: 10, reservedQuantity: 2, status: "IN_STOCK" } },
    },
  });
  availableProductSlug = available.slug;

  const reserved = await prisma.product.create({
    data: {
      brandId, categoryId, name: "Reserved Battery", slug: `reserved-battery-${suffix}`,
      sku: `IT-RESERVED-${suffix}`, status: "ACTIVE", capacityAh: 70,
      balances: { create: { locationId, quantity: 5, reservedQuantity: 5, status: "IN_STOCK" } },
    },
  });
  reservedProductSlug = reserved.slug;

  const noPrice = await prisma.product.create({
    data: {
      brandId, categoryId, name: "Inquiry Battery", slug: `inquiry-battery-${suffix}`,
      sku: `IT-INQUIRY-${suffix}`, status: "ACTIVE", capacityAh: 80,
      balances: { create: { locationId, quantity: 4, reservedQuantity: 0, status: "IN_STOCK" } },
    },
  });
  unknownPriceProductSlug = noPrice.slug;

  const make = await prisma.vehicleMake.create({
    data: { name: "Integration Motors", slug: `integration-motors-${suffix}` },
  });
  makeId = make.id;
  const model = await prisma.vehicleModel.create({
    data: { makeId, name: "Integration Model", slug: `integration-model-${suffix}` },
  });
  modelId = model.id;
  await prisma.productCompatibility.create({
    data: { productId: available.id, vehicleModelId: modelId },
  });
})();

after({ timeout: 30000 }, async () => {
  try {
    await setupPromise;
    await prisma.productCompatibility.deleteMany({ where: { vehicleModelId: modelId } });
    await prisma.vehicleModel.deleteMany({ where: { makeId } });
    if (makeId) await prisma.vehicleMake.deleteMany({ where: { id: makeId } });
    await prisma.product.deleteMany({ where: { slug: { in: [availableProductSlug, reservedProductSlug, unknownPriceProductSlug] } } });
    if (locationId) await prisma.inventoryLocation.deleteMany({ where: { id: locationId } });
    if (categoryId) await prisma.category.deleteMany({ where: { id: categoryId } });
    if (brandId) await prisma.brand.deleteMany({ where: { id: brandId } });
  } finally {
    // Close the listener first, then terminate active/idle keep-alive sockets.
    // Node's HTTP server docs recommend this order to avoid a close race.
    if (server) {
      const closed = new Promise<void>((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
      for (const socket of serverSockets) socket.destroy();
      server.closeAllConnections();
      server.closeIdleConnections();
      await closed;
    }
    await prisma.$disconnect();
  }
});

test("readiness reports PostgreSQL connectivity", { timeout: 20000 }, async () => {
  await setupPromise;
  assert.ok(baseUrl, "Integration server base URL must be initialized");
  const response = await fetch(`${baseUrl}/ready`);
  assert.equal(response.status, 200);
  const body = await response.json() as { data: { dependencies: { database: string } } };
  assert.equal(body.data.dependencies.database, "connected");
});

test("catalog excludes fully reserved stock and preserves unknown prices as inquiry", { timeout: 20000 }, async () => {
  await setupPromise;
  const response = await fetch(`${baseUrl}/catalog/products?pageSize=100`);
  assert.equal(response.status, 200);
  const body = await response.json() as { data: Array<{ slug: string; price: { amount: number | null; state: string }; inventory: { available: number } }> };
  const slugs = body.data.map((item) => item.slug);
  assert.ok(slugs.includes(availableProductSlug));
  assert.ok(slugs.includes(unknownPriceProductSlug));
  assert.ok(!slugs.includes(reservedProductSlug));
  const inquiry = body.data.find((item) => item.slug === unknownPriceProductSlug);
  assert.equal(inquiry?.price.amount, null);
  assert.equal(inquiry?.price.state, "INQUIRY_REQUIRED");
  assert.equal(inquiry?.inventory.available, 4);
});

test("price sorting applies before pagination across the complete result set", { timeout: 20000 }, async () => {
  await setupPromise;
  const response = await fetch(`${baseUrl}/catalog/products?sort=price_asc&page=1&pageSize=1`);
  assert.equal(response.status, 200);
  const body = await response.json() as { data: Array<{ slug: string }> };
  assert.equal(body.data.length, 1);
  assert.equal(body.data[0]?.slug, availableProductSlug);
});

test("vehicle selector only returns makes backed by public compatible stock", { timeout: 20000 }, async () => {
  await setupPromise;
  const response = await fetch(`${baseUrl}/catalog/selector/makes`);
  assert.equal(response.status, 200);
  const body = await response.json() as { data: Array<{ id: string }> };
  assert.ok(body.data.some((make) => make.id === makeId));
});

test("invalid catalog filters return a structured 400 response", { timeout: 20000 }, async () => {
  await setupPromise;
  const response = await fetch(`${baseUrl}/catalog/products?page=0`);
  assert.equal(response.status, 400);
  const body = await response.json() as { error: { code: string } };
  assert.equal(body.error.code, "INVALID_QUERY");
});
