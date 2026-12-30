import { PageIntro } from "@/components/page-states";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/lib/auth/session";
import { listUsers } from "@/lib/admin";
import { updateUserStatusAction } from "@/lib/admin-actions";

export const metadata = { title: "Users" };

export default async function AdminUsersPage() {
  await requirePermission("users.manage");
  const users = await listUsers();

  return (
    <div className="space-y-6">
      <PageIntro title="Users and roles" description="Review accounts and change account status." />
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Roles</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Update</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b last:border-0">
                <td className="px-4 py-3">{user.full_name}</td>
                <td className="px-4 py-3">{user.email}</td>
                <td className="px-4 py-3">{user.roles}</td>
                <td className="px-4 py-3 capitalize">{user.account_status}</td>
                <td className="px-4 py-3">
                  <form action={updateUserStatusAction} className="flex gap-2">
                    <input type="hidden" name="userId" value={user.id} />
                    <select
                      name="status"
                      defaultValue={user.account_status}
                      className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm"
                    >
                      <option value="active">Active</option>
                      <option value="suspended">Suspended</option>
                      <option value="pending">Pending</option>
                    </select>
                    <Button type="submit" variant="outline">
                      Save
                    </Button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
