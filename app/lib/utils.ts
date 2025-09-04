import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Delete a cookie across common scopes (path/domain variations)
export function deleteCookie(name: string) {
  if (typeof document === "undefined") return;

  const expires = "Thu, 01 Jan 1970 00:00:00 GMT";
  const paths = ["/", "", "/app", "/"];
  const hostname = typeof window !== "undefined" ? window.location.hostname : undefined;

  // Base deletions (no domain)
  paths.forEach(p => {
    document.cookie = `${name}=; expires=${expires}; path=${p}`;
    document.cookie = `${name}=; Max-Age=0; path=${p}`;
  });

  // Delete for exact domain
  if (hostname) {
    paths.forEach(p => {
      document.cookie = `${name}=; expires=${expires}; path=${p}; domain=${hostname}`;
      document.cookie = `${name}=; Max-Age=0; path=${p}; domain=${hostname}`;
    });
  }

  // Delete for top-level domain if subdomain (e.g., app.example.com -> .example.com)
  if (hostname && hostname.split(".").length > 2) {
    const parts = hostname.split(".");
    const topLevel = `.${parts.slice(-2).join(".")}`;
    paths.forEach(p => {
      document.cookie = `${name}=; expires=${expires}; path=${p}; domain=${topLevel}`;
      document.cookie = `${name}=; Max-Age=0; path=${p}; domain=${topLevel}`;
    });
  }
}
