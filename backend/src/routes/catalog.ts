import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";

export const catalogRouter = Router();

const querySchema = z.object({
  q: z.string().trim().max(120).optional(),
  brand: z.string().trim().max(80).optional(),
  category: z.string().trim().max(80).optional(),
  minAh: z.coerce.number().finite().nonnegative().optional(),
  maxAh: z.coerce.number().finite().nonnegative().optional(),
  minLengthMm: z.coerce.number().finite().nonnegative().optional(),
  maxLengthMm: z.coerce.number().finite().nonnegative().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(24),
  sort: z.enum(["newest", "name_asc", "capacity_asc", "capacity_desc", "price_asc", "price_desc"]).default("newest"),
});

const now = () => new Date();

function publicAvailability(balances: Array<{ quantity: number | null; reservedQuantity: number; status: string }>) {
  const known = balances.filter((b) => b.quantity !== null);
  const available = known.reduce((sum, b) => sum + Math.max(0, (b.quantity ?? 0) - b.reservedQuantity), 0);
  const states = known.map((b) => b.status);
  if (available <= 0) return { available: 0, state: "OUT_OF_STOCK" as const };
  if (states.includes("LOW_STOCK")) return { available, state: "LOW_STOCK" as const };
  return { available, state: "IN_STOCK" as const };
}

function serializeProduct(product: any) {
  const current = now();
  const activePrice = product.prices.find((p: any) => p.status === "ACTIVE" && p.validFrom <= current && (!p.validUntil || p.validUntil > current));
  const inventory = publicAvailability(product.balances);
  const amount = activePrice ? Number(activePrice.amount) : null;
  const primaryImage = product.images.find((image: any) => image.file.isPublic);
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    brand: { id: product.brand.id, name: product.brand.name, slug: product.brand.slug },
    capacityAh: product.capacityAh === null ? null : Number(product.capacityAh),
    voltage: product.voltage === null ? null : Number(product.voltage),
    imageUrl: primaryImage?.file.storageKey ?? null,
    isInquiryOnly: product.isInquiryOnly || amount === null,
    price: { amount, currency: "IRR", state: amount === null ? "INQUIRY_REQUIRED" : "AVAILABLE" },
    inventory,
  };
}

const publicProductWhere: any = {
  status: "ACTIVE" as const,
  balances: { some: { status: { in: ["IN_STOCK", "LOW_STOCK"] }, quantity: { gt: 0 }, location: { isActive: true } } },
};

const productInclude: any = {
  brand: { select: { id: true, name: true, slug: true } },
  prices: { where: { status: "ACTIVE" as const }, orderBy: { validFrom: "desc" as const } },
  balances: { where: { location: { isActive: true } }, select: { quantity: true, reservedQuantity: true, status: true } },
  images: { where: { isPrimary: true, file: { isPublic: true } }, orderBy: { sortOrder: "asc" as const }, take: 1, include: { file: { select: { storageKey: true, isPublic: true } } } },
};

catalogRouter.get("/brands", async (_request, response, next) => {
  try {
    const brands = await prisma.brand.findMany({
      where: { status: "ACTIVE", products: { some: { ...publicProductWhere } } },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, slug: true, description: true, isFeatured: true },
    });
    response.json({ success: true, data: brands });
  } catch (error) { next(error); }
});

catalogRouter.get("/categories", async (_request, response, next) => {
  try {
    const categories = await prisma.category.findMany({
      where: { status: "ACTIVE", products: { some: { ...publicProductWhere } } },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, slug: true, description: true, parentId: true },
    });
    response.json({ success: true, data: categories });
  } catch (error) { next(error); }
});

catalogRouter.get("/products", async (request, response, next) => {
  try {
    const parsed = querySchema.safeParse(request.query);
    if (!parsed.success) {
      response.status(400).json({ success: false, error: { code: "INVALID_QUERY", message: "فیلترهای کاتالوگ معتبر نیستند.", details: parsed.error.flatten() } });
      return;
    }
    const q = parsed.data;
    const where: any = {
      ...publicProductWhere,
      ...(q.brand ? { brand: { slug: q.brand, status: "ACTIVE" } } : {}),
      ...(q.category ? { category: { slug: q.category, status: "ACTIVE" } } : {}),
      ...(q.q ? { OR: [{ name: { contains: q.q, mode: "insensitive" } }, { sku: { contains: q.q, mode: "insensitive" } }, { shortDescription: { contains: q.q, mode: "insensitive" } }] } : {}),
      ...(q.minAh !== undefined || q.maxAh !== undefined ? { capacityAh: { ...(q.minAh !== undefined ? { gte: q.minAh } : {}), ...(q.maxAh !== undefined ? { lte: q.maxAh } : {}) } } : {}),
      ...(q.minLengthMm !== undefined || q.maxLengthMm !== undefined ? { lengthMm: { ...(q.minLengthMm !== undefined ? { gte: q.minLengthMm } : {}), ...(q.maxLengthMm !== undefined ? { lte: q.maxLengthMm } : {}) } } : {}),
    };
    const orderBy: any = q.sort === "name_asc" ? { name: "asc" }
      : q.sort === "capacity_asc" ? { capacityAh: "asc" }
      : q.sort === "capacity_desc" ? { capacityAh: "desc" }
      : { createdAt: "desc" };
    const [products, total] = await prisma.$transaction([
      prisma.product.findMany({ where, include: productInclude, orderBy, skip: (q.page - 1) * q.pageSize, take: q.pageSize }),
      prisma.product.count({ where }),
    ]);
    let rows = products.map(serializeProduct);
    if (q.sort === "price_asc" || q.sort === "price_desc") {
      rows = rows.sort((a, b) => {
        if (a.price.amount === null) return 1;
        if (b.price.amount === null) return -1;
        return q.sort === "price_asc" ? a.price.amount - b.price.amount : b.price.amount - a.price.amount;
      });
    }
    response.json({ success: true, data: rows, meta: { page: q.page, pageSize: q.pageSize, total, totalPages: Math.ceil(total / q.pageSize) } });
  } catch (error) { next(error); }
});

catalogRouter.get("/products/:slug", async (request, response, next) => {
  try {
    const product: any = await prisma.product.findFirst({
      where: { ...publicProductWhere, slug: request.params.slug, brand: { status: "ACTIVE" } },
      include: {
        ...productInclude,
        specs: { orderBy: { sortOrder: "asc" } },
        images: { where: { file: { isPublic: true } }, orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }], include: { file: { select: { storageKey: true, isPublic: true } } } },
        warranties: { where: { isPublished: true }, orderBy: { createdAt: "desc" }, take: 1 },
      } as any,
    });
    if (!product) {
      response.status(404).json({ success: false, error: { code: "PRODUCT_NOT_FOUND", message: "محصول موردنظر پیدا نشد." } });
      return;
    }
    const summary = serializeProduct(product);
    response.json({
      success: true,
      data: {
        ...summary,
        description: product.description,
        specifications: product.specs.map((spec: any) => ({ label: spec.label, value: spec.value, unit: spec.unit })),
        images: product.images.map((image: any) => ({ url: image.file.storageKey, alt: image.altText })),
        warranty: product.warranties[0] ? { durationMonths: product.warranties[0].durationMonths, terms: product.warranties[0].terms } : null,
      },
    });
  } catch (error) { next(error); }
});

catalogRouter.get("/selector/makes", async (_request, response, next) => {
  try {
    const makes = await prisma.vehicleMake.findMany({
      where: {
        models: {
          some: {
            compatibilities: {
              some: { product: { ...publicProductWhere, brand: { status: "ACTIVE" } } },
            },
          },
        },
      },
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    });
    response.json({ success: true, data: makes });
  } catch (error) { next(error); }
});

catalogRouter.get("/selector/makes/:makeId/models", async (request, response, next) => {
  try {
    const makeId = z.string().uuid().safeParse(request.params.makeId);
    if (!makeId.success) {
      response.status(400).json({ success: false, error: { code: "INVALID_MAKE_ID", message: "شناسه خودروساز معتبر نیست." } });
      return;
    }
    const models = await prisma.vehicleModel.findMany({ where: { makeId: makeId.data, compatibilities: { some: { product: { ...publicProductWhere, brand: { status: "ACTIVE" } } } } }, orderBy: { name: "asc" }, select: { id: true, makeId: true, name: true, slug: true } });
    response.json({ success: true, data: models });
  } catch (error) { next(error); }
});

catalogRouter.get("/selector/compatibility", async (request, response, next) => {
  try {
    const parsed = z.object({ modelId: z.string().uuid(), year: z.coerce.number().int().min(1900).max(2200).optional() }).safeParse(request.query);
    if (!parsed.success) {
      response.status(400).json({ success: false, error: { code: "INVALID_QUERY", message: "مشخصات خودرو معتبر نیست." } });
      return;
    }
    const { modelId, year } = parsed.data;
    const matches = await prisma.productCompatibility.findMany({
      where: { vehicleModelId: modelId, ...(year ? { AND: [{ OR: [{ yearFrom: null }, { yearFrom: { lte: year } }] }, { OR: [{ yearTo: null }, { yearTo: { gte: year } }] }] } : {}) },
      include: { product: { include: productInclude } },
    } as any);
    const products = matches.flatMap((match: any) => {
      const product = match.product;
      if (!product || product.status !== "ACTIVE" || product.brand.status !== "ACTIVE") return [];
      const availability = publicAvailability(product.balances);
      return availability.available > 0 ? [serializeProduct(product)] : [];
    });
    response.json({ success: true, data: products, meta: { total: products.length } });
  } catch (error) { next(error); }
});
