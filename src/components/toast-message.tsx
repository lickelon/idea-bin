type ToastMessageProps = {
  message: string | null;
};

export default function ToastMessage({ message }: ToastMessageProps) {
  if (!message) {
    return null;
  }

  return (
    <div aria-live="polite" className="toast-viewport">
      <div className="toast-message">{message}</div>
    </div>
  );
}
