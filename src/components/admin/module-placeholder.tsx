import { EmptyState, PageIntro } from "@/components/page-states";

export function ModulePlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="space-y-6">
      <PageIntro title={title} description={description} />
      <EmptyState
        title={`${title} is not wired yet`}
        description="This foundation includes the protected route, role checks, and data model. Module workflows come in later phases."
      />
    </div>
  );
}
