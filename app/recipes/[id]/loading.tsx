import { PageSection } from "@/components/layout/page-section";
import { ContentCard } from "@/components/layout/content-card";
import { Skeleton } from "@/components/shared/skeleton";

export default function RecipeDetailLoading() {
  return (
    <PageSection variant="wide">
      <article className="space-y-6">
        {/* Title + action area */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2 flex-1">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-full max-w-xl" />
            <Skeleton className="h-4 w-1/2 max-w-sm" />
            <div className="flex gap-2 pt-1">
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
          </div>
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>

        {/* Ingredients card */}
        <ContentCard padding="default" className="space-y-3">
          <Skeleton className="h-4 w-24" />
          <div className="space-y-2 pl-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-4" style={{ width: `${55 + (i % 3) * 15}%` }} />
            ))}
          </div>
        </ContentCard>

        {/* Instructions card */}
        <ContentCard padding="form" className="space-y-3">
          <Skeleton className="h-4 w-28" />
          <div className="space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-4" style={{ width: `${70 + (i % 4) * 8}%` }} />
            ))}
          </div>
        </ContentCard>
      </article>
    </PageSection>
  );
}
