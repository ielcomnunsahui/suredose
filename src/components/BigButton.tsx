import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "danger";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  fullWidth?: boolean;
}

const styles: Record<Variant, string> = {
  primary:
    "bg-primary text-primary-foreground hover:bg-[hsl(var(--primary-hover))] active:scale-[0.99]",
  secondary:
    "bg-accent text-accent-foreground hover:bg-[hsl(var(--primary-soft))]",
  outline:
    "border-2 border-primary text-primary bg-transparent hover:bg-[hsl(var(--primary-soft))]",
  ghost: "bg-transparent text-foreground hover:bg-muted",
  danger:
    "bg-destructive text-destructive-foreground hover:opacity-90",
};

const BigButton = forwardRef<HTMLButtonElement, Props>(
  ({ variant = "primary", fullWidth = true, className, ...rest }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex h-14 items-center justify-center rounded-2xl px-6 text-base font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50",
        fullWidth && "w-full",
        styles[variant],
        className
      )}
      {...rest}
    />
  )
);
BigButton.displayName = "BigButton";
export default BigButton;
