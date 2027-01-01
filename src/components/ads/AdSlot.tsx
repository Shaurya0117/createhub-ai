import { siteConfig } from "@/config/site";

type AdVariant = "leaderboard" | "in-content" | "sidebar";

interface AdSlotProps {
  slotId?: string;
  variant?: AdVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<AdVariant, string> = {
  leaderboard: "min-h-[96px] sm:min-h-[104px] w-full",
  "in-content": "min-h-[120px] sm:min-h-[140px] w-full",
  sidebar: "min-h-[260px] w-full",
};

/**
 * CLS-safe ad container. Renders a reserved, unobtrusive placeholder until
 * NEXT_PUBLIC_ADSENSE_CLIENT and a slotId are configured for production.
 */
export function AdSlot({
  slotId,
  variant = "leaderboard",
  className = "",
}: AdSlotProps) {
  const isConfigured = Boolean(siteConfig.adsenseClientId && slotId);

  return (
    <aside
      aria-label="Advertisement"
      className={`my-6 flex flex-col items-center justify-center rounded-2xl border border-border-subtle/70 bg-surface-muted/35 px-4 py-3 text-center ${VARIANT_CLASSES[variant]} ${className}`}
    >
      <span className="mb-1 font-mono text-[10px] font-medium uppercase tracking-widest text-muted/80">
        Advertisement
      </span>
      {isConfigured ? (
        <ins
          className="adsbygoogle block w-full"
          style={{ display: "block" }}
          data-ad-client={siteConfig.adsenseClientId}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      ) : (
        <p className="text-xs text-muted/80">
          Responsive ad slot ({variant}) — space reserved for zero layout shift
        </p>
      )}
    </aside>
  );
}
