import React from 'react';
import { UNAVAILABLE_LABEL, type BatteryProduct } from '../../data/catalog';
import { BatteryMediaFrame } from '../BrandMarks';

interface ProductCardProps {
  product: BatteryProduct;
  viewMode?: 'grid' | 'list';
  onViewDetails: (productId: string) => void;
  onAddToCart: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  viewMode = 'grid',
  onViewDetails,
  onAddToCart,
}) => {
  const capacityText = typeof product.capacityAh === 'number' ? `${product.capacityAh} Ah` : UNAVAILABLE_LABEL;
  const ccaText = typeof product.cca === 'number' ? `${product.cca} A` : UNAVAILABLE_LABEL;
  const weightText =
    typeof product.weightKg === 'number' ? `${product.weightKg.toFixed(2)} kg` : UNAVAILABLE_LABEL;
  const dimensionsText = product.dimensions
    ? `${product.dimensions.length} × ${product.dimensions.width} × ${product.dimensions.height}`
    : UNAVAILABLE_LABEL;

  if (viewMode === 'list') {
    return (
      <article
        data-testid={`product-card-${product.id}`}
        className="ata-card ata-card-interactive rounded-lg p-4 sm:p-5 flex flex-col md:flex-row gap-5 items-stretch group"
      >
        <div className="md:w-64 shrink-0">
          <BatteryMediaFrame product={product} />
        </div>

        <div className="flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="text-[11px] text-[#8294A6] flex flex-wrap items-center gap-1.5">
              <span className="text-[#00D2F8] font-semibold">{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span>{product.categoryFa}</span>
              {product.construction && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-spec" dir="ltr">
                    {product.construction}
                  </span>
                </>
              )}
              {product.caseType && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-spec" dir="ltr">
                    Type {product.caseType}
                  </span>
                </>
              )}
              {product.holdDown && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-spec" dir="ltr">
                    {product.holdDown}
                  </span>
                </>
              )}
            </div>

            <h2 className="text-base sm:text-lg font-bold text-[#F2F6F8] leading-snug transition-colors group-hover:text-[#00D2F8]">
              {product.nameFa}
            </h2>

            {product.modelDuplicateNote && (
              <p className="text-[11px] text-[#D4AF37]">{product.modelDuplicateNote}</p>
            )}

            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#202D3A] text-xs">
              <div>
                <dt className="text-[10px] text-[#8294A6]">کد مدل</dt>
                <dd className="font-spec font-bold text-[#00D2F8]" dir="ltr">
                  {product.modelCode}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] text-[#8294A6]">ظرفیت / CCA</dt>
                <dd className="font-spec font-bold text-[#F2F6F8]" dir="ltr">
                  {typeof product.capacityAh === 'number' && typeof product.cca === 'number'
                    ? `${product.capacityAh} Ah · ${product.cca} A`
                    : capacityText}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] text-[#8294A6]">ابعاد (mm)</dt>
                <dd className="font-spec text-[#C4C6CD]" dir="ltr">
                  {product.dimensions
                    ? `${product.dimensions.length}×${product.dimensions.width}×${product.dimensions.height}`
                    : UNAVAILABLE_LABEL}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] text-[#8294A6]">وزن</dt>
                <dd className="font-spec font-semibold text-[#F2F6F8]" dir="ltr">
                  {weightText}
                </dd>
              </div>
            </dl>
          </div>

          <div className="pt-3 border-t border-[#202D3A] flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs">
              <span className="text-[#8294A6]">قیمت و موجودی: </span>
              <span className="font-semibold text-[#D4AF37] transition-opacity group-hover:opacity-100">
                {product.priceStatus}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label={`مشاهده جزئیات ${product.shortTitleFa} (${product.modelCode})`}
                onClick={() => onViewDetails(product.id)}
                className="min-h-[40px] px-4 py-2 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#F2F6F8] ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
              >
                مشاهده جزئیات
              </button>
              <button
                type="button"
                aria-label={`افزودن ${product.shortTitleFa} (${product.modelCode}) به سبد`}
                onClick={() => onAddToCart(product.id)}
                className="min-h-[40px] px-4 py-2 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold ata-btn-press shadow-[0_0_0_rgba(0,210,248,0)] group-hover:shadow-[0_4px_16px_rgba(0,210,248,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F6F8]"
              >
                افزودن به سبد
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      data-testid={`product-card-${product.id}`}
      className="ata-card ata-card-interactive rounded-lg p-5 flex flex-col justify-between group"
    >
      <div className="space-y-4">
        <BatteryMediaFrame product={product} />

        <div className="space-y-1.5">
          <div className="text-[11px] text-[#8294A6] flex flex-wrap items-center gap-1.5">
            <span className="text-[#00D2F8] font-semibold">{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span>{product.categoryFa}</span>
            {product.construction && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-spec" dir="ltr">
                  {product.construction}
                </span>
              </>
            )}
            {product.caseType && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-spec" dir="ltr">
                  Type {product.caseType}
                </span>
              </>
            )}
          </div>
          <h2 className="text-base font-bold text-[#F2F6F8] leading-snug transition-colors group-hover:text-[#00D2F8]">
            {product.nameFa}
          </h2>
          {product.modelDuplicateNote && (
            <p className="text-[11px] text-[#8294A6]">{product.modelDuplicateNote}</p>
          )}
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 pt-3 border-t border-[#202D3A] text-xs">
          <div className="flex items-center justify-between">
            <dt className="text-[#8294A6]">کد مدل:</dt>
            <dd className="font-spec font-bold text-[#00D2F8]" dir="ltr">
              {product.modelCode}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-[#8294A6]">ظرفیت:</dt>
            <dd className="font-spec font-bold text-[#F2F6F8]" dir="ltr">
              {capacityText}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-[#8294A6]">CCA:</dt>
            <dd className="font-spec font-semibold text-[#F2F6F8]" dir="ltr">
              {ccaText}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-[#8294A6]">وزن:</dt>
            <dd className="font-spec font-semibold text-[#F2F6F8]" dir="ltr">
              {weightText}
            </dd>
          </div>
          <div className="col-span-2 flex items-center justify-between pt-1 border-t border-[#202D3A]/60">
            <dt className="text-[#8294A6]">ابعاد جدول (mm):</dt>
            <dd className="font-spec text-[11px] text-[#C4C6CD]" dir="ltr">
              {dimensionsText}
            </dd>
          </div>
        </dl>
      </div>

      <div className="pt-4 mt-4 border-t border-[#202D3A] space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#8294A6]">قیمت و موجودی:</span>
          <span className="font-semibold text-[#D4AF37] transition-opacity group-hover:opacity-100">
            {product.priceStatus}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            aria-label={`مشاهده جزئیات ${product.shortTitleFa} (${product.modelCode})`}
            onClick={() => onViewDetails(product.id)}
            className="min-h-[40px] px-3 py-2 rounded-md bg-[#0D1B2A] border border-[#202D3A] hover:border-[#00D2F8] text-xs font-semibold text-[#F2F6F8] ata-btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2F8]"
          >
            مشاهده جزئیات
          </button>
          <button
            type="button"
            aria-label={`افزودن ${product.shortTitleFa} (${product.modelCode}) به سبد`}
            onClick={() => onAddToCart(product.id)}
            className="min-h-[40px] px-3 py-2 rounded-md bg-[#00D2F8] hover:bg-[#4DE2FA] text-[#001325] text-xs font-bold ata-btn-press shadow-[0_0_0_rgba(0,210,248,0)] group-hover:shadow-[0_4px_16px_rgba(0,210,248,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2F6F8]"
          >
            افزودن به سبد
          </button>
        </div>
      </div>
    </article>
  );
};
