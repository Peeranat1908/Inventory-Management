"use client";

import { useState, useEffect, useMemo } from "react";
import { Plus, Search, Edit, Trash2 } from "lucide-react";
import AppShell from "@/components/app-shell";
import AddUserForm from "@/components/users/add-user-form";
import EditUserForm from "@/components/users/edit-user-form";
import { getUsers, deleteUser } from "@/api/user/user";

type User = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  status: "active" | "inactive";
};

export default function UserPage() {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddUser, setShowAddUser] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Authentication token not found. Please log in.");
      }

      const data = await getUsers(token);
      const processedUsers: User[] = data.map((u) => ({
        ...u,
        status: "active",
      }));

      setUsers(processedUsers);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function onDelete(id: string) {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No token found. Please log in again.");
      }

      await deleteUser(id, token);
      await loadUsers();
    } catch (err: any) {
      console.error(err);
    }
  }

  const filteredUsers = useMemo(
    () =>
      users.filter((u) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          (u.name || "").toLowerCase().includes(q) ||
          (u.email || "").toLowerCase().includes(q) ||
          (u.role || "").toLowerCase().includes(q)
        );
      }),
    [users, search]
  );

  return (
    <AppShell
      title="Team"
      subtitle="Accounts & permissions"
      currentPage="/user"
      ariaBusy={loading}
    >
      <div className="bg-white rounded-lg border border-zinc-200 overflow-hidden">
        <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-sm font-semibold text-zinc-950">
            Team members{" "}
            <span className="text-zinc-400 font-normal font-mono-num ml-1">
              ({filteredUsers.length})
            </span>
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:flex-initial sm:w-56">
              <Search className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search users..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-zinc-200 rounded-md text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button
              className="inline-flex items-center gap-1.5 bg-[#337bb3] hover:bg-[#296594] text-white text-xs font-medium px-3.5 py-1.5 rounded-md transition cursor-pointer"
              onClick={() => setShowAddUser(true)}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add member</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center text-xs text-zinc-500">
            Loading team members...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-zinc-50 border-y border-zinc-200 text-zinc-500 text-left text-[11px] font-medium uppercase tracking-wider">
                  <th className="py-2.5 px-5">Name</th>
                  <th className="py-2.5 px-4">Email</th>
                  <th className="py-2.5 px-4">Role</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredUsers.map((u, idx) => {
                  const isAdmin = u.role === "admin";
                  return (
                    <tr
                      key={u.id || u.email || idx}
                      className="hover:bg-zinc-50/80 transition-colors"
                    >
                      <td className="py-3 px-5 font-medium text-zinc-950">
                        {u.name || "Unnamed"}
                      </td>
                      <td className="py-3 px-4 text-zinc-600">
                        {u.email || "—"}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium capitalize ${
                            isAdmin
                              ? "bg-[#eef5fa] text-[#235a85] border border-[#c5ddf0]"
                              : "bg-zinc-100 text-zinc-700"
                          }`}
                        >
                          {u.role || "user"}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1.5 text-xs text-zinc-700 capitalize">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              u.status === "active"
                                ? "bg-emerald-500"
                                : "bg-zinc-400"
                            }`}
                          />
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3 px-5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setEditingUser(u)}
                            className="p-1.5 text-[#337bb3] hover:bg-[#eef5fa] rounded transition-colors cursor-pointer"
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => onDelete(u.id)}
                            className="p-1.5 text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!loading && filteredUsers.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 px-4 text-center text-xs text-zinc-500"
                    >
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AddUserForm
        open={showAddUser}
        onClose={() => setShowAddUser(false)}
        onCreated={loadUsers}
      />
      <EditUserForm
        open={!!editingUser}
        user={editingUser}
        onClose={() => setEditingUser(null)}
        onUpdated={() => {
          setEditingUser(null);
          loadUsers();
        }}
      />
    </AppShell>
  );
}
