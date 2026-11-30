import React from 'react';
import { AlertCircle } from 'lucide-react';
import { MOCK_DATA_NOTICE } from '../../data/mockData';

export const MockDataBanner: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  return (
    <div className={`w-full bg-[#F5F5F5] border-b border-[#E5E5E5] px-4 ${compact ? 'py-1.5 text-xs' : 'py-2 text-xs'} flex items-center justify-between text-[#737373]`}>
      <div className="flex items-center gap-2">
        <span className="inline-block w-2 h-2 rounded-full bg-[#111111]" />
        <span className="font-mono uppercase tracking-wider text-[11px] font-medium text-[#111111]">
          {MOCK_DATA_NOTICE}
        </span>
        <span className="hidden sm:inline text-[#737373]">
          — Visual development stage. No persistent database connected.
        </span>
      </div>
      <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#737373]">
        <AlertCircle size={12} className="text-[#111111]" />
        <span>Mock Mode Active</span>
      </div>
    </div>
  );
};
