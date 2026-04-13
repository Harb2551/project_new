import InlineAlert from "./InlineAlert";

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, onRetry }) => {
  return (
    <InlineAlert
      title="Something went wrong"
      message={message}
      actionLabel={onRetry ? "Try again" : undefined}
      onAction={onRetry}
      className="mb-6"
    />
  );
};

export default ErrorMessage;
