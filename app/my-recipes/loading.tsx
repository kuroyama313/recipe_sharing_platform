import { PageSection } from "@/components/layout/page-section";
import { ContentCard } from "@/components/layout/content-card";
import { Skeleton } from "@/components/shared/skeleton";
import { SkeletonRecipeGrid } from "@/components/recipes/skeleton-recipe-grid";

export default function MyRecipesLoading() {
  return (
    <PageSection variant="wide">
      <div className="flex flex-col gap-4">
        {/* Header */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-8 w-32 rounded-full" />
        </div>

        {/* Search bar */}
        <ContentCard padding="default">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Skeleton className="h-9 flex-1 rounded-lg" />
            <div className="flex gap-2">
              <Skeleton className="h-8 w-20 rounded-full" />
            </div>
          </div>
        </ContentCard>

        <SkeletonRecipeGrid />
      </div>
    </PageSection>
  );
}
