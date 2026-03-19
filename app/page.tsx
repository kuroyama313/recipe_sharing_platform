import Link from "next/link";
import { Flame } from "lucide-react";
import { PageSection } from "@/components/layout/page-section";

export default function Home() {
  return (
    <PageSection variant="narrow" className="items-center text-center">
        <div className="flex flex-col items-center gap-4">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
            <Flame className="h-4 w-4" />
            Community-driven recipe discovery
          </p>
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            Share your favorite recipes.
            <br />
            Discover new ones every day.
          </h1>
          <p className="max-w-lg text-sm text-slate-950">
            Upload your recipes, explore dishes from home cooks around the
            world, and save your favorites into a personal cookbook.
          </p>
        </div>
        <Link
          href="/login"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
        >
          Share a recipe
        </Link>
    </PageSection>
  );
}
