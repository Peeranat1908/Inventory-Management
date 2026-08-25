"use client";

import { useState, useEffect, useMemo } from "react";
import { Users, Menu, X, Plus, Search, Edit, Trash2 } from "lucide-react";
import Sidebar from "@/components/sidebar";
import AddUserForm from "@/components/users/add-user-form";
import EditUserForm from "@/components/users/edit-user-form";
import { getUsers, deleteUser } from "@/api/user/user";
import WelcomeUser from "@/components/welcome";

type User = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  status: "active" | "inactive";
};

export default function UserPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentPage] = useState<string>("/user");
  const [activeTab] = useState("User List");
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

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("username");
    window.location.href = "/";
  };

  return (
    <div className="h-screen flex overflow-hidden bg-gray-100">
      {sidebarOpen && (
        <div className="fixed inset-0 flex z-40 md:hidden">
          <button
            type="button"
            className="fixed inset-0 bg-gray-600 bg-opacity-75"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar overlay"
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <button
                type="button"
                className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="h-6 w-6 text-white" />
              </button>
            </div>
            <Sidebar currentPage={currentPage} onLogout={handleLogout} />
          </div>
        </div>
      )}

      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64">
          <Sidebar currentPage={currentPage} onLogout={handleLogout} />
        </div>
      </div>

      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        <div className="relative z-10 flex-shrink-0 flex h-16 bg-white shadow">
          <button
            type="button"
            className="px-4 border-r border-gray-200 text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 md:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex-1 px-4 flex justify-between items-center">
            <div className="flex-1 flex">
              <h1 className="text-2xl font-semibold text-gray-900 flex items-center">
                <Users className="h-8 w-8 mr-3 text-indigo-600" />
                User Management
              </h1>
            </div>
            <div className="ml-4 flex items-center md:ml-6 space-x-4">
              <WelcomeUser />
            </div>
          </div>
        </div>

        <main className="flex-1 relative overflow-y-auto focus:outline-none">
          <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-900">{activeTab}</h2>
              {activeTab === "User List" && (
                <button
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center space-x-2"
                  onClick={() => setShowAddUser(true)}
                >
                  <Plus className="h-4 w-4" />
                  <span>Add User</span>
                </button>
              )}
            </div>

            <div className="mb-4">
              <div className="relative">
                <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search users"
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {activeTab === "User List" && (
              <div className="bg-white rounded-2xl shadow border">
                {loading ? (
                  <div className="py-10 text-center text-gray-500">
                    Loading users...
                  </div>
                ) : (
                  <table className="min-w-full">
                    <thead>
                      <tr className="bg-gray-50 text-gray-700 text-left">
                        <th className="py-3 px-4 font-medium">Name</th>
                        <th className="py-3 px-4 font-medium">Email</th>
                        <th className="py-3 px-4 font-medium">Role</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                        <th className="py-3 px-4 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((u, idx) => (
                        <tr
                          key={u.id || u.email || idx}
                          className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}
                        >
                          <td className="py-3 px-4 text-gray-700">
                            {u.name || "-"}
                          </td>
                          <td className="py-3 px-4 text-blue-600">
                            {u.email || "-"}
                          </td>
                          <td className="py-3 px-4 text-gray-700">
                            {u.role || "user"}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-3 py-1 rounded text-xs font-semibold ${
                                u.status === "active"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-gray-200 text-gray-600"
                              }`}
                            >
                              {u.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 flex gap-2">
                            <button
                              onClick={() => setEditingUser(u)}
                              className="p-1 text-blue-600 hover:bg-blue-200 rounded"
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </button>

                            <button
                              onClick={() => onDelete(u.id)}
                              className="p-1 text-red-600 hover:bg-red-200 rounded"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {!loading && filteredUsers.length === 0 && (
                        <tr>
                          <td
                            colSpan={5}
                            className="py-6 px-4 text-center text-gray-500"
                          >
                            No users found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}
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
        </main>
      </div>
    </div>
  );
}
