import { AlertCircle, CheckCircle2, Info } from "lucide-react";

interface InlineAlertProps {
  message: string;
  title?: string;
  variant?: "error" | "success" | "info";
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
  className?: string;
}

const VARIANT_STYLES = {
  error: {
    container: "bg-red-900/30 border-red-700",
    icon: "text-red-400",
    title: "text-red-300",
    message: "text-red-400",
    button: "text-red-300 hover:text-red-200",
    Icon: AlertCircle,
  },
  success: {
    container: "bg-green-900/30 border-green-700",
    icon: "text-green-400",
    title: "text-green-300",
    message: "text-green-400",
    button: "text-green-300 hover:text-green-200",
    Icon: CheckCircle2,
  },
  info: {
    container: "bg-purple-900/30 border-purple-700",
    icon: "text-purple-300",
    title: "text-purple-200",
    message: "text-purple-300",
    button: "text-purple-200 hover:text-white",
    Icon: Info,
  },
};

const InlineAlert: React.FC<InlineAlertProps> = ({
  message,
  title,
  variant = "error",
  actionLabel,
  onAction,
  compact = false,
  className = "",
}) => {
  const styles = VARIANT_STYLES[variant];
  const Icon = styles.Icon;

  return (
    <div
      className={`border rounded-lg flex items-start gap-3 ${styles.container} ${
        compact ? "p-3" : "p-4"
      } ${className}`.trim()}
    >
      <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${styles.icon}`} />
      <div className="min-w-0 flex-1">
        {title && (
          <p className={`font-medium mb-1 ${compact ? "text-sm" : "text-sm"} ${styles.title}`}>
            {title}
          </p>
        )}
        <p className={`${compact ? "text-sm" : "text-sm"} ${styles.message}`}>{message}</p>
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className={`mt-2 text-sm font-medium transition-colors ${styles.button}`}
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
};

export default InlineAlert;
