import { createApiUrl } from "@/api/createApiUrl";
import type { User } from "@/types/user";

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: "user" | "admin";
}
export interface UpdateUserPayload {
  name: string;
  email: string;
  oldPassword?: string;
  newPassword?: string;
}

const handleApiError = async (res: Response, op: string) => {
  const errorData: unknown = await res.json().catch(() => ({}));
  let message = `Failed to ${op}`;
  if (errorData && typeof errorData === "object") {
    const obj = errorData as Record<string, unknown>;
    if (typeof obj.error === "string" && obj.error) message = obj.error;
    else if (typeof obj.message === "string" && obj.message)
      message = obj.message;
  }
  throw new Error(message);
};

export const getMe = async (): Promise<{ role: "admin" | "user" | null }> => {
  try {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;

    const res = await fetch(createApiUrl("/users/me"), {
      method: "GET",
      headers: {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: "include",
      cache: "no-store",
    });

    if (!res.ok) return { role: null };

    const data: unknown = await res.json().catch(() => ({}));
    const raw =
      typeof data === "object" && data
        ? (data as any).role ??
          (data as any).user?.role ??
          (data as any).data?.role
        : null;

    const r = typeof raw === "string" ? raw.toLowerCase() : null;

    let role: "admin" | "user" | null = null;
    if (r === "admin") {
      role = "admin";
    } else if (r === "user") {
      role = "user";
    }

    return { role };
  } catch {
    return { role: null };
  }
};

export const getUsers = async (token: string): Promise<User[]> => {
  const res = await fetch(createApiUrl("/users"), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    await handleApiError(res, "fetch users");
  }

  const data: User[] = await res.json();
  // ย้ายโลจิกการประมวลผลมาไว้ที่นี่
  return data.map((u) => ({
    ...u,
    status: "active",
  }));
};

export const createUser = async (
  userData: CreateUserPayload,
  token: string
): Promise<any> => {
  const response = await fetch(createApiUrl("/users"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    await handleApiError(response, "create user");
  }
  return response.json();
};

export const deleteUser = async (
  userId: string,
  token: string
): Promise<any> => {
  const response = await fetch(createApiUrl(`/users/${userId}`), {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    await handleApiError(response, "delete user");
  }

  return response.json();
};

export const updateUser = async (
  userId: string,
  payload: UpdateUserPayload,
  token: string
): Promise<any> => {
  const response = await fetch(createApiUrl(`/users/${userId}`), {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    await handleApiError(response, "update user");
  }
  return response.json();
};
