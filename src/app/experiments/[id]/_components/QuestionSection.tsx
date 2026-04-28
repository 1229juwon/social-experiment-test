import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import type { TrolleyQuestion } from "@/lib/trolleyTests";

type QuestionSectionProps = {
  question: TrolleyQuestion;
  currentIndex: number;
  total: number;
  selectedChoiceId?: string;
  onSelectChoice: (questionId: string, choiceId: string) => void;
  onPrevious: () => void;
  onNext: () => void;
};

export function QuestionSection({
  question,
  currentIndex,
  total,
  selectedChoiceId,
  onSelectChoice,
  onPrevious,
  onNext,
}: QuestionSectionProps) {
  return (
    <section className="mt-6">
      <Card>
        <p className="text-sm font-semibold text-primary-strong">
          문항 {currentIndex + 1} / {total}
        </p>
        <CardTitle className="mt-1">{question.title}</CardTitle>
        <CardDescription className="mt-3 whitespace-pre-line text-[0.96rem] leading-7 text-foreground">
          {question.scenario}
        </CardDescription>

        <div className="mt-6 grid gap-3">
          {question.choices.map((choice) => {
            const isSelected = selectedChoiceId === choice.id;

            return (
              <button
                key={choice.id}
                type="button"
                onClick={() => onSelectChoice(question.id, choice.id)}
                className={
                  "rounded-[16px] border p-4 text-left transition-all " +
                  (isSelected
                    ? "border-primary bg-primary-soft"
                    : "border-line bg-surface hover:border-primary/35")
                }
              >
                <p className="text-[1rem] font-semibold text-foreground">{choice.title}</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{choice.detail}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant="ghost" onClick={onPrevious} disabled={currentIndex === 0}>
            이전 문항
          </Button>
          <Button variant="secondary" onClick={onNext} disabled={currentIndex === total - 1}>
            다음 문항
          </Button>
        </div>
      </Card>
    </section>
  );
}
