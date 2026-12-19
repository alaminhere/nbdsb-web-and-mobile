import Swal from "sweetalert2";

const cssVar = (name: string, fallback: string) => {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
};

const themeColors = () => ({
  background: cssVar("--surface", "#172333"),
  text: cssVar("--text-primary", "#f1f5f9"),
  muted: cssVar("--text-muted", "#a7b5c7"),
  primary: cssVar("--primary", "#d45b72"),
  success: cssVar("--success", "#00A645"),
  danger: cssVar("--error", "#ef4444"),
  warning: cssVar("--warning", "#f59e0b"),
  neutral: cssVar("--surface-hover", "#203147"),
});

const customClass = {
  popup: "my-swal-popup",
  title: "my-swal-title",
  confirmButton: "my-swal-button",
};

const handleAlert = (success: boolean, message: string) => {
  const c = themeColors();
  const accent = success ? c.success : c.danger;

  Swal.fire({
    icon: success ? "success" : "error",
    iconColor: accent,
    title: success ? "Success" : "Error",
    text: message,
    background: c.background,
    color: c.text,
    customClass,
    confirmButtonText: success ? "Ok" : "Try Again",
    confirmButtonColor: accent,
  });
};

export default handleAlert;

export const handleConfirm = async (message: string) => {
  const c = themeColors();

  const result = await Swal.fire({
    icon: "warning",
    iconColor: c.warning,
    title: "Are you sure?",
    text: message,
    background: c.background,
    color: c.text,
    showCancelButton: true,
    confirmButtonText: "Yes, proceed",
    cancelButtonText: "Cancel",
    confirmButtonColor: c.primary,
    cancelButtonColor: c.neutral,
    customClass,
  });

  return result.isConfirmed;
};
