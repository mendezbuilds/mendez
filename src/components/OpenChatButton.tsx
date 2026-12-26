"use client";

export default function OpenChatButton({
  label = "Book your build",
  prefill = "Hey Mendez — I'd like to book a build.",
  className = "btn-primary",
  style,
}: {
  label?: string;
  prefill?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <button
      type="button"
      className={className}
      style={style}
      onClick={() => {
        window.dispatchEvent(new CustomEvent("mendez:open-chat", { detail: { prefill } }));
      }}
    >
      {label}
    </button>
  );
}
