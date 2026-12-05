// src/components/home/Button.tsx
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

type ButtonVariant = "primary" | "outline" | "white";
type ButtonSize = "md" | "sm";

interface ButtonProps {
  /** Internal route ("/login") or external URL ("https://..."). */
  to: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

const isInternalUrl = (url: string): boolean =>
  url.startsWith("/") && !url.startsWith("//");

const Button = ({
  to,
  children,
  variant = "primary",
  size = "md",
  className = "",
}: ButtonProps) => {
  const classes = [
    "btn",
    variant !== "primary" ? variant : "",
    size === "sm" ? "small" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (isInternalUrl(to)) {
    return (
      <Link className={classes} to={to}>
        {children}
      </Link>
    );
  }

  return (
    <a className={classes} href={to}>
      {children}
    </a>
  );
};

export default Button;
