type FormMessageProps = {
  message: string;
  tone?: "error" | "success" | "info";
  className?: string;
};

export default function FormMessage({
  message,
  tone = "info",
  className = "",
}: FormMessageProps) {
  if (!message) return null;

  const styles = {
    error: "border-2 border-ink/[0.133] bg-ink/10 text-ink",
    success: "bg-brand/15 text-ink",
    info: "bg-ink/5 text-ink",
  }[tone];

  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-xl px-3 py-2 text-sm font-medium ${styles} ${className}`}
    >
      {message}
    </p>
  );
}
