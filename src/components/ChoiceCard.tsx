import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props {
  selected?: boolean;
  onClick?: () => void;
  children?: ReactNode;
  className?: string;
  icon?: ReactNode;
  description?: string;
  title?: string;
}

export default function ChoiceCard({ selected, onClick, children, className, icon, description, title }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all",
        selected
          ? "border-primary bg-[hsl(var(--primary-soft))]"
          : "border-border bg-card hover:border-primary/40",
        className
      )}
    >
      {icon && (
        <span
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            selected ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
          )}
        >
          {icon}
        </span>
      )}
      <div className="flex-1">
        {title ? (
          <>
            <div className="font-semibold leading-tight">{title}</div>
            {description && (
              <div className="mt-0.5 text-sm text-muted-foreground">{description}</div>
            )}
          </>
        ) : (
          children
        )}
      </div>
    </button>
  );
}
