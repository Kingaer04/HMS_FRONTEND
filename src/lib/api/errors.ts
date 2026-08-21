import { AxiosError } from "axios";

export type ErrorType = "auth" | "network" | "server" | "validation" | "unknown";

export interface ApiError {
  type: ErrorType;
  status?: number;
  title: string;
  message: string;
}

export function parseApiError(err: unknown): ApiError {
  if (err && typeof err === "object" && "isAxiosError" in err) {
    const axiosErr = err as AxiosError<{
      message?: string;
      title?: string;
      errors?: Record<string, string[]>;
    }>;

    // No response → network/connection problem
    if (!axiosErr.response) {
      const msg = axiosErr.message ?? "";
      if (msg.includes("Network Error") || axiosErr.code === "ECONNREFUSED") {
        return {
          type: "network",
          title: "Cannot reach the server",
          message:
            "The request could not be sent. Make sure the HMS backend is running on port 57619 and try again.",
        };
      }
      if (msg.includes("timeout") || axiosErr.code === "ETIMEDOUT") {
        return {
          type: "network",
          title: "Request timed out",
          message: "The server took too long to respond. It may be overloaded — please try again.",
        };
      }
      return {
        type: "network",
        title: "Network error",
        message: "A network error occurred. Please check your connection and try again.",
      };
    }

    const status = axiosErr.response.status;
    const data   = axiosErr.response.data;
    const serverMsg =
      data?.message ||
      data?.title ||
      (data?.errors ? Object.values(data.errors).flat().join(". ") : null);

    switch (status) {
      case 400:
        return { type: "validation", status,
          title: "Invalid data",
          message: serverMsg || "Some fields are invalid. Please review your inputs." };
      case 401:
        return { type: "auth", status,
          title: "Incorrect credentials",
          message: serverMsg || "The email/UID or password you entered is wrong. Please try again." };
      case 403:
        return { type: "auth", status,
          title: "Access denied",
          message: serverMsg || "You don't have permission to do this." };
      case 404:
        return { type: "auth", status,
          title: "Account not found",
          message: serverMsg || "No account matches those credentials. Check your details or register first." };
      case 409:
        return { type: "validation", status,
          title: "Account already exists",
          message: serverMsg || "An account with these details already exists. Try signing in instead." };
      case 500:
        return { type: "server", status,
          title: "Server error (500)",
          message: serverMsg || "The server encountered an internal error. This is not a login problem — please try again or contact support." };
      case 502: case 503: case 504:
        return { type: "server", status,
          title: `Server unavailable (${status})`,
          message: "The server is temporarily unavailable. Please try again shortly." };
      default:
        return { type: "unknown", status,
          title: `Unexpected error (${status})`,
          message: serverMsg || "Something went wrong. Please try again." };
    }
  }

  if (err instanceof Error) {
    return { type: "unknown", title: "Error", message: err.message };
  }
  return { type: "unknown", title: "Error", message: "An unexpected error occurred." };
}

export function errorColors(type: ErrorType) {
  switch (type) {
    case "network": return { bg: "#FFF7ED", border: "#FED7AA", title: "#C2410C", text: "#92400E", icon: "🔌" };
    case "server":  return { bg: "#FFF7ED", border: "#FED7AA", title: "#C2410C", text: "#92400E", icon: "⚙️" };
    case "auth":    return { bg: "#FFF1F2", border: "#FECDD3", title: "#BE123C", text: "#9F1239", icon: "🔐" };
    case "validation": return { bg: "#FFFBEB", border: "#FDE68A", title: "#92400E", text: "#78350F", icon: "⚠️" };
    default:        return { bg: "#FFF1F2", border: "#FECDD3", title: "#BE123C", text: "#9F1239", icon: "⚠️" };
  }
}
