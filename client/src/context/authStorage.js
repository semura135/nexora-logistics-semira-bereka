const AUTH_TOKEN_KEY = "nexora_token";
const AUTH_USER_KEY = "nexora_user";
const validRoles = new Set(["admin", "staff", "driver"]);

export function clearStoredAuth(storage = localStorage) {
  storage.removeItem(AUTH_TOKEN_KEY);
  storage.removeItem(AUTH_USER_KEY);
}

export function readStoredUser(storage = localStorage) {
  const token = storage.getItem(AUTH_TOKEN_KEY);
  const savedUser = storage.getItem(AUTH_USER_KEY);

  if (!token || !savedUser) {
    clearStoredAuth(storage);
    return null;
  }

  try {
    const user = JSON.parse(savedUser);

    if (
      !user ||
      typeof user !== "object" ||
      Array.isArray(user) ||
      !Number.isSafeInteger(user.id) ||
      user.id <= 0 ||
      typeof user.fullName !== "string" ||
      typeof user.email !== "string" ||
      !validRoles.has(user.role)
    ) {
      throw new Error("Stored authentication user is invalid.");
    }

    return user;
  } catch {
    clearStoredAuth(storage);
    return null;
  }
}
