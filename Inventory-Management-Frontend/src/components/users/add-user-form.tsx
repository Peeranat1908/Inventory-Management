"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { createUser, CreateUserPayload } from "@/api/user/user";

interface AddUserFormProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export default function AddUserForm({
  open,
  onClose,
  onCreated,
}: AddUserFormProps) {
  const [addName, setAddName] = useState("");
  const [addEmail, setAddEmail] = useState("");
  const [addPassword, setAddPassword] = useState("");
  const [addRole, setAddRole] = useState<"user" | "admin">("user");
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  if (!open) return null;

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    setAddLoading(true);
    setAddError(null);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No token found");
      }

      const payload: CreateUserPayload = {
        name: addName,
        email: addEmail,
        password: addPassword,
        role: addRole,
      };

      await createUser(payload, token);

      setAddName("");
      setAddEmail("");
      setAddPassword("");
      setAddRole("user");
      setAddLoading(false);
      onClose();
      onCreated();
    } catch (err: any) {
      setAddError(err.message || "Failed to add user");
      setAddLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md relative">
        <button
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
          onClick={onClose}
        >
          <X className="w-6 h-6" />
        </button>
        <h2 className="text-xl font-bold mb-4 text-gray-900">Add User</h2>
        <form onSubmit={onAdd}>
          <div className="mb-4">
            <label htmlFor="add-user-name" className="block text-gray-700 mb-1">
              Name
            </label>
            <input
              id="add-user-name"
              type="text"
              className="w-full rounded px-3 py-2 text-gray-900 border"
              placeholder="Enter name"
              value={addName}
              onChange={(e) => setAddName(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <label
              htmlFor="add-user-email"
              className="block text-gray-700 mb-1"
            >
              Email
            </label>
            <input
              id="add-user-email"
              type="email"
              className="w-full rounded px-3 py-2 text-gray-900 border"
              placeholder="Enter email"
              value={addEmail}
              onChange={(e) => setAddEmail(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <label
              htmlFor="add-user-password"
              className="block text-gray-700 mb-1"
            >
              Password
            </label>
            <input
              id="add-user-password"
              type="password"
              className="w-full rounded px-3 py-2 text-gray-900 border"
              placeholder="Enter password"
              value={addPassword}
              onChange={(e) => setAddPassword(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <label htmlFor="add-user-role" className="block text-gray-700 mb-1">
              Role
            </label>
            <select
              id="add-user-role"
              className="w-full rounded px-3 py-2 text-gray-900 border"
              value={addRole}
              onChange={(e) => setAddRole(e.target.value as "user" | "admin")}
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          {addError && (
            <div className="mb-2 text-red-500 text-sm">{addError}</div>
          )}
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            disabled={addLoading}
          >
            {addLoading ? "Adding..." : "Add"}
          </button>
        </form>
      </div>
    </div>
  );
}
