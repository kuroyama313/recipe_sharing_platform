import { PageSection } from "@/components/layout/page-section";
import { ContentCard } from "@/components/layout/content-card";
import { Skeleton } from "@/components/shared/skeleton";
import { SkeletonRecipeGrid } from "@/components/recipes/skeleton-recipe-grid";

export default function RecipesLoading() {
  return (
    <PageSection variant="wide">
      {/* Page heading */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-6 w-44" />
        <Skeleton className="h-4 w-64" />
      </div>

      {/* Search bar card */}
      <ContentCard padding="default" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Skeleton className="h-9 flex-1 rounded-lg" />
          <div className="flex gap-2">
            <Skeleton className="h-8 w-20 rounded-full" />
            <Skeleton className="h-8 w-16 rounded-full" />
          </div>
        </div>
        <Skeleton className="h-4 w-32" />
      </ContentCard>

      <SkeletonRecipeGrid />
    </PageSection>
  );
}
