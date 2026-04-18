import { ReactNode } from "react";
import { ChevronLeft, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

interface Props {
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  children: ReactNode;
  step?: { current: number; total: number };
}

export default function ShellHeader({ title, subtitle, onBack, children, step }: Props) {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen sd-gradient">
      <header className="mx-auto flex w-full max-w-md items-center justify-between px-5 pt-6">
        {onBack ? (
          <button
            onClick={onBack}
            className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full text-foreground hover:bg-muted"
            aria-label="Back"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        ) : (
          <Link to="/" className="-ml-2 flex h-10 items-center px-2 text-foreground">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <span className="ml-1.5 text-sm font-semibold">SureDose</span>
          </Link>
        )}
        {step && (
          <span className="text-xs font-medium text-muted-foreground">
            Step {step.current} of {step.total}
          </span>
        )}
        <button
          onClick={() => navigate("/")}
          className="text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          Exit
        </button>
      </header>

      <div className="sd-shell sd-fade-in" key={`${title}-${step?.current ?? 0}`}>
        {(title || subtitle) && (
          <div className="mb-5 mt-2">
            {title && <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>}
            {subtitle && <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
