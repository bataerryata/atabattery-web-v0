import React from 'react';

export interface SpecRow {
  label: string;
  value: string;
  ltr?: boolean;
  accent?: 'cyan' | 'gold' | 'default';
}

interface SpecTableProps {
  title?: string;
  rows: SpecRow[];
  className?: string;
}

export const SpecTable: React.FC<SpecTableProps> = ({ title, rows, className = '' }) => (
  <div className={`ata-card rounded-xl p-6 space-y-4 ${className}`}>
    {title && <h2 className="text-base font-bold text-[#F2F6F8]">{title}</h2>}
    <dl className="divide-y divide-[#202D3A] text-xs sm:text-sm">
      {rows.map((row) => (
        <div key={row.label} className="py-2.5 flex items-center justify-between gap-4">
          <dt className="text-[#8294A6]">{row.label}</dt>
          <dd
            className={`font-semibold ${
              row.accent === 'cyan'
                ? 'text-[#00D2F8]'
                : row.accent === 'gold'
                  ? 'text-[#D4AF37]'
                  : 'text-[#F2F6F8]'
            } ${row.ltr ? 'font-spec' : ''}`}
            dir={row.ltr ? 'ltr' : 'rtl'}
          >
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  </div>
);
