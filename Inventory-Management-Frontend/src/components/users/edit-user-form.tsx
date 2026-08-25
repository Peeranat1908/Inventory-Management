"use client";

import React, { useState, useEffect, useId } from "react";
import { X } from "lucide-react";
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
    }
  }, [user]);

  if (!open || !user) return null;

  async function onEditSubmit(e: React.FormEvent) {
    if (open) {
      setError(null);
      setOldPassword("");
      setNewPassword("");
    }
    e.preventDefault();
    setLoading(true);
    setError(null);
    if (newPassword === oldPassword) {
      setError("New password must be different from old password");
      setLoading(false);
      return;
    }
    if (!user) {
      setError("No user data available");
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md relative">
        <button
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
          onClick={onClose}
        >
          <X className="w-6 h-6" />
        </button>
        <h2 className="text-xl font-bold mb-4 text-gray-900">
          Edit User: {user.name}
        </h2>
        <form onSubmit={onEditSubmit}>
          <div className="mb-4">
            <label htmlFor={nameId} className="block text-gray-700 mb-1">
              Name
            </label>
            <input
              type="text"
              className="w-full rounded px-3 py-2 text-gray-900 border"
              placeholder="Enter name"
              value={editName}
              id={nameId}
              onChange={(e) => setEditName(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <label htmlFor={emailId} className="block text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              className="w-full rounded px-3 py-2 text-gray-900 border"
              placeholder="Enter email"
              value={editEmail}
              id={emailId}
              onChange={(e) => setEditEmail(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <label htmlFor={oldPasswordId} className="block text-gray-700 mb-1">
              Old Password
            </label>
            <input
              type="password"
              className="w-full rounded px-3 py-2 text-gray-900 border"
              placeholder="Leave blank to keep current password"
              value={oldPassword}
              id={oldPasswordId}
              onChange={(e) => {
                setOldPassword(e.target.value);
                if (error) setError(null);
              }}
            />
          </div>
          <div className="mb-4">
            <label htmlFor={newPasswordId} className="block text-gray-700 mb-1">
              New Password
            </label>
            <input
              type="password"
              className="w-full rounded px-3 py-2 text-gray-900 border"
              placeholder="Leave blank to keep current password"
              value={newPassword}
              id={newPasswordId}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (error) setError(null);
              }}
            />
          </div>
          {error && <div className="mb-2 text-red-500 text-sm">{error}</div>}
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}
