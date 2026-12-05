import { Database } from "lucide-react";

interface PreviewBannerProps {
  entityName: string;
}

export function PreviewBanner({ entityName }: PreviewBannerProps) {
  return (
    <div className="rounded-xl border border-[#1B4332]/20 bg-[#F5F1EB] px-4 py-3 text-xs text-[#1F2933]">
      <div className="flex items-start gap-2.5 sm:items-center">
        <Database className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332] sm:mt-0" />
        <p>
          <span className="font-semibold">Preview Mode:</span> Showing sample{" "}
          {entityName}. Add your keys in{" "}
          <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#1B4332]">
            .env.local
          </code>{" "}
          and run{" "}
          <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#1B4332]">
            supabase/schema.sql
          </code>{" "}
          for live Supabase data.
        </p>
      </div>
    </div>
  );
}
