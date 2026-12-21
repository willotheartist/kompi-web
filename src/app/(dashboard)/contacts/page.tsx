import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { getContacts } from "@/lib/contacts";
import { ContactsClient } from "@/components/contacts/contacts-client";
import { CreateWorkspaceEmpty } from "@/components/dashboard/create-workspace-empty";

export const dynamic = "force-dynamic";
export const metadata = { title: "Contacts" };

export default async function ContactsPage() {
  const user = await requireUser();
  const workspace = await getActiveWorkspace(user.id);
  if (!workspace) return <CreateWorkspaceEmpty />;
  const contacts = await getContacts(workspace.id, user.id);
  return <ContactsClient contacts={contacts} />;
}
