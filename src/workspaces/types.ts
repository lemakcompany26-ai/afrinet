export type WorkspaceRole = "customer" | "professional" | "seller";

export interface WorkspaceNavItem {
  label: string;
  to: string;
  icon: string;
}

export interface WorkspaceMetric {
  label: string;
  value: string;
  detail: string;
  tone?: "purple" | "green" | "blue" | "orange";
}

export interface WorkspaceAction {
  title: string;
  description: string;
  to: string;
  icon: string;
  tone?: "purple" | "green" | "blue" | "orange";
}
