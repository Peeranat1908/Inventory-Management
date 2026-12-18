"use client";

import React, { useState } from "react";
import FormDialog from "@/components/shared/form-dialog";
import FormActions from "@/components/shared/form-actions";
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
    <FormDialog
      open={open}
      onClose={onClose}
      title="Add Team Member"
      maxWidth="sm"
    >
      <form onSubmit={onAdd} className="space-y-4">
        {addError && (
          <div className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
            {addError}
          </div>
        )}

        <div>
          <label
            htmlFor="add-user-name"
            className="block text-xs font-medium text-zinc-700 mb-1.5"
          >
            Name
          </label>
          <input
            id="add-user-name"
            type="text"
            className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
            placeholder="Full name"
            value={addName}
            onChange={(e) => setAddName(e.target.value)}
            required
          />
        </div>

        <div>
          <label
            htmlFor="add-user-email"
            className="block text-xs font-medium text-zinc-700 mb-1.5"
          >
            Email
          </label>
          <input
            id="add-user-email"
            type="email"
            className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
            placeholder="member@company.com"
            value={addEmail}
            onChange={(e) => setAddEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label
            htmlFor="add-user-password"
            className="block text-xs font-medium text-zinc-700 mb-1.5"
          >
            Password
          </label>
          <input
            id="add-user-password"
            type="password"
            className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
            placeholder="Create password"
            value={addPassword}
            onChange={(e) => setAddPassword(e.target.value)}
            required
          />
        </div>

        <div>
          <label
            htmlFor="add-user-role"
            className="block text-xs font-medium text-zinc-700 mb-1.5"
          >
            Role
          </label>
          <select
            id="add-user-role"
            className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
            value={addRole}
            onChange={(e) => setAddRole(e.target.value as "user" | "admin")}
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <FormActions
          onCancel={onClose}
          saving={addLoading}
          submitLabel="Add member"
        />
      </form>
    </FormDialog>
  );
}
