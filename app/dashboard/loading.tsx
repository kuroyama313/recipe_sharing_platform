import { PageSection } from "@/components/layout/page-section";
import { Skeleton } from "@/components/shared/skeleton";
import { SkeletonRecipeGrid } from "@/components/recipes/skeleton-recipe-grid";

function SectionHeader() {
  return (
    <div className="flex items-center justify-between">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-7 w-20 rounded-full" />
    </div>
  );
}

export default function DashboardLoading() {
  return (
    <PageSection variant="wide">
      <section className="space-y-4">
        <SectionHeader />
        <SkeletonRecipeGrid />
      </section>

      <section className="space-y-4">
        <SectionHeader />
        <SkeletonRecipeGrid />
      </section>

      <section className="space-y-4">
        <SectionHeader />
        <SkeletonRecipeGrid />
      </section>
    </PageSection>
  );
}
