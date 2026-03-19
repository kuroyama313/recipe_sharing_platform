import { PageSection } from "@/components/layout/page-section";
import { ContentCard } from "@/components/layout/content-card";
import { Skeleton } from "@/components/shared/skeleton";

function SkeletonField({ labelWidth = "w-16" }: { labelWidth?: string }) {
  return (
    <div className="space-y-1">
      <Skeleton className={`h-3.5 ${labelWidth}`} />
      <Skeleton className="h-9 w-full rounded-lg" />
    </div>
  );
}

export default function EditRecipeLoading() {
  return (
    <PageSection variant="narrow">
      {/* Back link + heading */}
      <div className="space-y-1">
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-8 w-36" />
        <Skeleton className="h-4 w-52" />
      </div>

      <ContentCard padding="form" className="space-y-6">
        <div className="space-y-4">
          <SkeletonField labelWidth="w-8" />
          <SkeletonField labelWidth="w-20" />

          {/* Categories row */}
          <div className="space-y-1">
            <Skeleton className="h-3.5 w-20" />
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-8 w-24 rounded-full" />
              <Skeleton className="h-8 w-28 rounded-full" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          </div>

          {/* Ingredients */}
          <div className="space-y-1">
            <Skeleton className="h-3.5 w-20" />
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-9 w-full rounded-lg" />
              ))}
            </div>
            <Skeleton className="mt-1 h-7 w-28 rounded-full" />
          </div>

          {/* Instructions */}
          <div className="space-y-1">
            <Skeleton className="h-3.5 w-24" />
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-lg" />
              ))}
            </div>
            <Skeleton className="mt-1 h-7 w-24 rounded-full" />
          </div>

          <div className="flex gap-4">
            <SkeletonField labelWidth="w-24" />
            <SkeletonField labelWidth="w-16" />
          </div>
        </div>

        {/* Save / Exit buttons */}
        <div className="flex justify-end gap-2">
          <Skeleton className="h-10 w-16 rounded-full" />
          <Skeleton className="h-10 w-16 rounded-full" />
        </div>
      </ContentCard>
    </PageSection>
  );
}
