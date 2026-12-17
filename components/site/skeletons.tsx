export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="rounded-[2rem] bg-ink/[0.035] p-1.5 ring-1 ring-ink/[0.06]">
          <div className="aspect-[5/4] animate-pulse rounded-[calc(2rem-0.375rem)] bg-ink/[0.06]" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-1/3 animate-pulse rounded-full bg-ink/[0.07]" />
            <div className="h-5 w-4/5 animate-pulse rounded-full bg-ink/[0.07]" />
            <div className="h-3 w-2/3 animate-pulse rounded-full bg-ink/[0.05]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ArticleSkeleton() {
  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-40" aria-hidden>
      <div className="h-4 w-40 animate-pulse rounded-full bg-ink/[0.07]" />
      <div className="mt-8 h-12 w-full animate-pulse rounded-2xl bg-ink/[0.07]" />
      <div className="mt-3 h-12 w-2/3 animate-pulse rounded-2xl bg-ink/[0.07]" />
      <div className="mt-12 aspect-[16/9] animate-pulse rounded-[2rem] bg-ink/[0.06]" />
      <div className="mt-10 space-y-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-4 animate-pulse rounded-full bg-ink/[0.05]" />
        ))}
      </div>
    </div>
  );
}
