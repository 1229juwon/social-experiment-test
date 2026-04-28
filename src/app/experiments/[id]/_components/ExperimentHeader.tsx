import { Badge } from "@/components/ui/Badge";

type ExperimentHeaderProps = {
  title: string;
  subtitle: string;
  description: string;
  questionCount: number;
  progress: number;
};

export function ExperimentHeader({
  title,
  subtitle,
  description,
  questionCount,
  progress,
}: ExperimentHeaderProps) {
  return (
    <section className="rounded-[24px] border border-line bg-surface p-6 shadow-card sm:p-8">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Badge tone="blue">{title}</Badge>
        <Badge tone="gray">{questionCount}문항</Badge>
      </div>
      <h1 className="title-xl text-foreground">{subtitle}</h1>
      <p className="body-md mt-2 max-w-3xl">{description}</p>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-sm font-medium text-muted-foreground">
          <span>진행률</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-line">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </section>
  );
}
