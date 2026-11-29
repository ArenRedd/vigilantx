import { PageHeader } from "@/components/app/page-header";
import { GlowCard } from "@/components/ui-custom/GlowCard";

/**
 * Placeholder page for routes that haven't been built in this phase.
 * Renders the top-of-content bar and a glass card announcing the layer.
 */
export function ComingSoon({
  title,
  subtitle,
  badge,
}: {
  title: string;
  subtitle?: string;
  badge?: string;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <PageHeader title={title} subtitle={subtitle} />
      <div className="flex flex-1 items-start justify-center px-8 pb-12">
        <GlowCard className="w-full max-w-3xl p-10 text-center">
          <p className="text-[13px] font-semibold tracking-[0.14em] text-accent-primary uppercase">
            {badge ?? "Layer"}
          </p>
          <h2 className="mt-3 text-[22px] font-semibold text-text-primary">
            {title}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-text-muted">
            This module is structural chrome for now — the real panel arrives in a
            later phase. The shell, glass treatment, and sliding nav are live.
          </p>
        </GlowCard>
      </div>
    </div>
  );
}