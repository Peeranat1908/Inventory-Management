"use client";

import React, { useState, useEffect, useId } from "react";
import FormDialog from "@/components/shared/form-dialog";
import FormActions from "@/components/shared/form-actions";
import { User } from "@/types/user";
import { updateUser, UpdateUserPayload } from "@/api/user/user";

interface EditUserFormProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onUpdated: () => void;
  readonly user: User | null;
}

export default function EditUserForm({
  open,
  onClose,
  user,
  onUpdated,
}: Readonly<EditUserFormProps>) {
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nameId = useId();
  const emailId = useId();
  const oldPasswordId = useId();
  const newPasswordId = useId();

  useEffect(() => {
    if (user) {
      setEditName(user.name);
      setEditEmail(user.email);
      setOldPassword("");
      setNewPassword("");
      setError(null);
    }
  }, [user, open]);

  if (!open || !user) return null;

  async function onEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (newPassword && newPassword === oldPassword) {
      setError("New password must be different from old password");
      setLoading(false);
      return;
    }
    if (!user) {
      setError("No user data available");
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No token found");

      const payload: UpdateUserPayload = {
        name: editName,
        email: editEmail,
      };
      if (newPassword) {
        payload.oldPassword = oldPassword;
        payload.newPassword = newPassword;
      }

      await updateUser(user.id, payload, token);

      setLoading(false);
      onClose();
      onUpdated();
    } catch (err: any) {
      setError(err.message || "Failed to update user");
      setLoading(false);
    }
  }

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={`Edit Member: ${user.name}`}
      maxWidth="sm"
    >
      <form onSubmit={onEditSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor={nameId}
            className="block text-xs font-medium text-zinc-700 mb-1.5"
          >
            Name
          </label>
          <input
            type="text"
            className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
            placeholder="Full name"
            value={editName}
            id={nameId}
            onChange={(e) => setEditName(e.target.value)}
            required
          />
        </div>

        <div>
          <label
            htmlFor={emailId}
            className="block text-xs font-medium text-zinc-700 mb-1.5"
          >
            Email
          </label>
          <input
            type="email"
            className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
            placeholder="member@company.com"
            value={editEmail}
            id={emailId}
            onChange={(e) => setEditEmail(e.target.value)}
            required
          />
        </div>

        <div className="pt-2 border-t border-zinc-100 space-y-4">
          <div>
            <label
              htmlFor={oldPasswordId}
              className="block text-xs font-medium text-zinc-700 mb-1.5"
            >
              Current password
            </label>
            <input
              type="password"
              className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
              placeholder="Leave blank to keep current password"
              value={oldPassword}
              id={oldPasswordId}
              onChange={(e) => {
                setOldPassword(e.target.value);
                if (error) setError(null);
              }}
            />
          </div>

          <div>
            <label
              htmlFor={newPasswordId}
              className="block text-xs font-medium text-zinc-700 mb-1.5"
            >
              New password
            </label>
            <input
              type="password"
              className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
              placeholder="Leave blank to keep current password"
              value={newPassword}
              id={newPasswordId}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (error) setError(null);
              }}
            />
          </div>
        </div>

        <FormActions
          onCancel={onClose}
          saving={loading}
          submitLabel="Save changes"
        />
      </form>
    </FormDialog>
  );
}
