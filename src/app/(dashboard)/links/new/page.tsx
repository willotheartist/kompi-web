import { CreateWorkspaceEmpty } from "@/components/dashboard/create-workspace-empty";
import { CreateLinkPage } from "@/components/links/create-link-page";
import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPlanLimits, planName } from "@/lib/plan-limits";
import { SHORT_LINK_BASE_URL } from "@/lib/urls";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams?: Promise<{
    workspaceId?: string;
  }>;
};

export default async function NewLinkPage({ searchParams }: PageProps) {
  const sp = (await searchParams) ?? {};

  const user = await requireUser();
  const workspace = await getActiveWorkspace(user.id, sp.workspaceId ?? null);

  if (!workspace) {
    return <CreateWorkspaceEmpty />;
  }

  // Same count the create API checks against, so the banner matches what happens on save.
  const used = await prisma.link.count({ where: { workspaceId: workspace.id, qrCodes: { none: {} } } });

  return (
    <CreateLinkPage
      workspaceId={workspace.id}
      usage={{ used, limit: getPlanLimits(workspace.plan).links, plan: planName(workspace.plan) }}
      shortBase={`${SHORT_LINK_BASE_URL.replace(/^https?:\/\//, "")}/r`}
    />
  );
}
