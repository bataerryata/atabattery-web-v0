import React from 'react';
import { UNAVAILABLE_LABEL, type BatteryProduct } from '../data/catalog';

interface BatteryDiagramProps {
  product: BatteryProduct;
}

export const BatteryDiagram: React.FC<BatteryDiagramProps> = ({ product }) => {
  const dims = product.dimensions;
  const isHeavy = product.category === 'heavy-duty';

  if (!dims) {
    return (
      <div className="ata-card rounded-lg p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#202D3A] pb-3">
          <h3 className="text-sm sm:text-base font-bold text-[#F2F6F8]">
            نقشه ابعاد و مشخصات هندسی ({product.modelCode})
          </h3>
          <span className="font-spec text-xs text-[#D4AF37]" dir="ltr">
            {product.brand} · {UNAVAILABLE_LABEL}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-[#C4C6CD] leading-relaxed">
          نقشه ابعادی دقیق (طول، عرض، ارتفاع و چیدمان قطب) برای این محصول در دیتاشیت فعلی ثبت نشده
          و نیازمند استعلام از واحد فنی است.
        </p>
      </div>
    );
  }

  const { length, width, height, totalHeight } = dims;
  const capLabel =
    typeof product.capacityAh === 'number' ? `${product.capacityAh} آمپر` : product.categoryFa;

  return (
    <div className="ata-card rounded-lg p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#202D3A] pb-3">
        <h3 className="text-sm sm:text-base font-bold text-[#F2F6F8]">
          نقشه بلوپرینت ابعادی و مسیر جریان ({product.modelCode})
        </h3>
        <span className="font-spec text-xs text-[#00D2F8]" dir="ltr">
          {product.caseType ? `DIN ${product.caseType}` : product.brand} · Hold-Down{' '}
          {product.holdDown ?? UNAVAILABLE_LABEL}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        {/* Blueprint Technical SVG Schematic with subtle animated energy path */}
        <div className="bg-[#030F1B] ata-blueprint-grid border border-[#202D3A] rounded-lg p-4 flex items-center justify-center">
          <svg
            viewBox="0 0 360 220"
            className="w-full max-w-[340px] h-auto"
            role="img"
            aria-label={`نمودار ابعاد باتری ${capLabel} با طول ${length}، عرض ${width} و ارتفاع کل ${totalHeight} میلی‌متر`}
          >
            {/* Internal Grid Plate Blueprint Silhouette */}
            <rect
              x="60"
              y="48"
              width="210"
              height="112"
              rx="4"
              fill="#0D1B2A"
              fillOpacity="0.92"
              stroke="#00D2F8"
              strokeWidth="1.5"
            />
            {[95, 130, 165, 200, 235].map((xPos) => (
              <line
                key={xPos}
                x1={xPos}
                y1="62"
                x2={xPos}
                y2="148"
                stroke="#202D3A"
                strokeWidth="1"
              />
            ))}

            {/* Top Lid */}
            <rect
              x="56"
              y="40"
              width="218"
              height="14"
              rx="2"
              fill="#202D3A"
              stroke="#8294A6"
              strokeWidth="1"
            />

            {/* Animated Cyan Energy Flow Circuit inside Blueprint */}
            <path
              d={isHeavy ? 'M90 40 V78 H240 V40' : 'M237 40 V78 H93 V40'}
              fill="none"
              stroke="#00D2F8"
              strokeWidth="1.5"
              strokeOpacity="0.8"
              className="ata-energy-flow"
            />

            {/* Terminals based on layout */}
            {isHeavy ? (
              <>
                <rect x="82" y="26" width="16" height="14" rx="2" fill="#D4AF37" />
                <text x="90" y="21" textAnchor="middle" fill="#D4AF37" fontSize="11" fontWeight="700">
                  +
                </text>
                <rect x="232" y="26" width="16" height="14" rx="2" fill="#00D2F8" />
                <text x="240" y="21" textAnchor="middle" fill="#00D2F8" fontSize="11" fontWeight="700">
                  -
                </text>
              </>
            ) : (
              <>
                <rect x="86" y="28" width="14" height="12" rx="2" fill="#00D2F8" />
                <text x="93" y="23" textAnchor="middle" fill="#00D2F8" fontSize="11" fontWeight="700">
                  -
                </text>
                <rect x="230" y="28" width="14" height="12" rx="2" fill="#D4AF37" />
                <text x="237" y="23" textAnchor="middle" fill="#D4AF37" fontSize="11" fontWeight="700">
                  +
                </text>
              </>
            )}

            {/* Base Hold-Down Flange */}
            {product.holdDown === 'B13' ? (
              <path d="M52 160 H278 V168 H52 Z" fill="#202D3A" stroke="#D4AF37" strokeWidth="1" />
            ) : (
              <line x1="60" y1="160" x2="270" y2="160" stroke="#8294A6" strokeWidth="1.5" />
            )}

            {/* Length Dimension Line */}
            <line x1="60" y1="186" x2="270" y2="186" stroke="#8294A6" strokeWidth="1" />
            <line x1="60" y1="180" x2="60" y2="192" stroke="#8294A6" strokeWidth="1" />
            <line x1="270" y1="180" x2="270" y2="192" stroke="#8294A6" strokeWidth="1" />
            <text
              x="165"
              y="204"
              textAnchor="middle"
              fill="#F2F6F8"
              fontSize="11"
              fontFamily="Space Grotesk, monospace"
            >
              L: {length} mm
            </text>

            {/* Total Height Dimension Line */}
            <line x1="306" y1="28" x2="306" y2="164" stroke="#00D2F8" strokeWidth="1" />
            <line x1="300" y1="28" x2="312" y2="28" stroke="#00D2F8" strokeWidth="1" />
            <line x1="300" y1="164" x2="312" y2="164" stroke="#00D2F8" strokeWidth="1" />
            <text x="316" y="98" fill="#00D2F8" fontSize="10" fontFamily="Space Grotesk, monospace">
              TH: {totalHeight}
            </text>

            {/* Case Height Dimension Line */}
            <line x1="34" y1="48" x2="34" y2="160" stroke="#8294A6" strokeWidth="1" />
            <line x1="28" y1="48" x2="40" y2="48" stroke="#8294A6" strokeWidth="1" />
            <line x1="28" y1="160" x2="40" y2="160" stroke="#8294A6" strokeWidth="1" />
            <text
              x="18"
              y="108"
              textAnchor="middle"
              fill="#C4C6CD"
              fontSize="10"
              fontFamily="Space Grotesk, monospace"
            >
              H:{height}
            </text>
          </svg>
        </div>

        {/* Dimensions Breakdown List */}
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between py-2 border-b border-[#202D3A]">
            <span className="text-[#8294A6]">طول کلی (Length)</span>
            <span className="font-spec font-bold text-[#F2F6F8]" dir="ltr">
              {length} mm
            </span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-[#202D3A]">
            <span className="text-[#8294A6]">عرض کلی (Width)</span>
            <span className="font-spec font-bold text-[#F2F6F8]" dir="ltr">
              {width} mm
            </span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-[#202D3A]">
            <span className="text-[#8294A6]">ارتفاع بدنه (Height)</span>
            <span className="font-spec font-bold text-[#F2F6F8]" dir="ltr">
              {height} mm
            </span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-[#202D3A]">
            <span className="text-[#8294A6]">ارتفاع با قطب (T.Height)</span>
            <span className="font-spec font-bold text-[#00D2F8]" dir="ltr">
              {totalHeight} mm
            </span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-[#202D3A]">
            <span className="text-[#8294A6]">نوع و چیدمان قطب (Terminal)</span>
            <span className="font-spec font-bold text-[#F2F6F8]" dir="ltr">
              {product.terminalType ?? UNAVAILABLE_LABEL} · Layout{' '}
              {product.terminalLayout ?? UNAVAILABLE_LABEL}
            </span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-[#8294A6]">پایه نگه‌دارنده (Hold-Down)</span>
            <span className="font-spec font-bold text-[#D4AF37]" dir="ltr">
              {product.holdDown ?? UNAVAILABLE_LABEL}
            </span>
          </div>
          {product.printedSideDimensions && (
            <div className="mt-2 p-2.5 rounded bg-[#030F1B] border border-[#202D3A] text-[11px] text-[#8294A6]">
              ابعاد درج‌شده در خلاصه کنار تصویر کاتالوگ:{' '}
              <span className="font-spec text-[#C4C6CD]" dir="ltr">
                {product.printedSideDimensions}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
