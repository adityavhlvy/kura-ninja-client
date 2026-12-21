import { buttonClass as button, fieldClass as field, chipClass as chip } from "@adityavhlvy/design-system";

export const buttonClass = (variant: Parameters<typeof button>[0] = "primary") =>
  `${button(variant)} glass action ${variant === "primary" ? "luminous" : ""}`;
export const fieldClass = `${field} glass field`;
export const chipClass = (active: boolean) => `${chip(active)} glass choice ${active ? "luminous" : ""}`;
