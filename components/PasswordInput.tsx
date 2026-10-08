"use client";

import { useState, type InputHTMLAttributes } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa6";
import { useLocale } from "@/components/LocaleProvider";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

/**
 * Password field with a show/hide (eye) button. Uses the same `field` style
 * as the other inputs; `className` is applied to the wrapper (e.g. spacing).
 */
export default function PasswordInput({ className = "", ...props }: Props) {
  const [visible, setVisible] = useState(false);
  const { t } = useLocale();

  return (
    <div className={`relative ${className}`}>
      <input {...props} type={visible ? "text" : "password"} className="field pr-12" />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        aria-label={visible ? t("auth.hidePassword") : t("auth.showPassword")}
        aria-pressed={visible}
        className="absolute right-1.5 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-ink/60 transition hover:bg-ink/5 hover:text-ink"
      >
        {visible ? <FaEyeSlash className="size-5" aria-hidden /> : <FaEye className="size-5" aria-hidden />}
      </button>
    </div>
  );
}
