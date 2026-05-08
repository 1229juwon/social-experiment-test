import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

interface TopbarProps {
  className?: string;
}

export function Topbar({ className }: TopbarProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-line bg-surface shadow-sm",
        className,
      )}
    >
      <nav className="topbar-shell flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 py-2 transition-colors hover:opacity-80"
        >
          <Image
            src="/favicon.ico"
            alt="TrolleyTests"
            width={24}
            height={24}
            className="rounded-lg"
          />
          <span className="text-base font-bold text-foreground">TrolleyTests</span>
        </Link>

        <ul className="flex items-center gap-6">
          <li>
            <Link
              href="/experiments"
              className="text-[0.95rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              실험
            </Link>
          </li>
          <li>
            <Link
              href="/escape-room"
              className="text-[0.95rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              탈출
            </Link>
          </li>
          <li>
            <Link
              href="/situation-deduction"
              className="text-[0.95rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              상황 추리게임
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
