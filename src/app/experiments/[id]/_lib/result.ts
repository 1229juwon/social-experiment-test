import type { MoralAxis, MoralSignal, Experiment } from "@/lib/tests";

export type AnswerMap = Record<string, string>;

export type AxisScore = Record<MoralAxis, number>;

export type AxisPercentage = {
  axis: MoralAxis;
  score: number;
  percent: number;
};

export type SelectedAnswer = {
  questionId: string;
  questionTitle: string;
  scenario: string;
  choiceId: string;
  choiceTitle: string;
  choiceDetail: string;
  scores: Partial<Record<MoralAxis, number>>;
  signals: MoralSignal[];
};

export type ExperimentResult = {
  axisScore: AxisScore;
  topAxis: MoralAxis;
  totalScore: number;
  percentages: AxisPercentage[];
  selectedAnswers: SelectedAnswer[];
  answeredCount: number;
  totalQuestions: number;
  progressPercent: number;
};

export function computeExperimentResult(
  experiment: Experiment,
  answers: AnswerMap,
): ExperimentResult {
  const axisScore: AxisScore = {
    utilitarian: 0,
    deontological: 0,
    virtue: 0,
    care: 0,
    autonomy: 0,
    justice: 0,
    sanctity: 0,
  };

  const selectedAnswers: SelectedAnswer[] = [];

  for (const question of experiment.questions) {
    const selectedId = answers[question.id];
    if (!selectedId) continue;

    const selectedChoice = question.choices.find((choice) => choice.id === selectedId);
    if (!selectedChoice) continue;

    // add scores safely (scores is partial)
    axisScore.utilitarian += selectedChoice.scores.utilitarian ?? 0;
    axisScore.deontological += selectedChoice.scores.deontological ?? 0;
    axisScore.virtue += selectedChoice.scores.virtue ?? 0;
    axisScore.care += selectedChoice.scores.care ?? 0;
    axisScore.autonomy += selectedChoice.scores.autonomy ?? 0;
    axisScore.justice += selectedChoice.scores.justice ?? 0;
    axisScore.sanctity += selectedChoice.scores.sanctity ?? 0;

    selectedAnswers.push({
      questionId: question.id,
      questionTitle: question.title,
      scenario: question.scenario,
      choiceId: selectedChoice.id,
      choiceTitle: selectedChoice.title,
      choiceDetail: selectedChoice.detail,
      scores: selectedChoice.scores,
      signals: selectedChoice.signals ?? [],
    });
  }

  const totalQuestions = experiment.questions.length;
  const answeredCount = selectedAnswers.length;
  const progressPercent = totalQuestions === 0 ? 0 : Math.round((answeredCount / totalQuestions) * 100);

  const totalScore = Object.values(axisScore).reduce((sum, value) => sum + value, 0);

  const percentages: AxisPercentage[] = (
    Object.entries(axisScore) as Array<[MoralAxis, number]>
  ).map(([axis, score]) => ({
    axis,
    score,
    percent: totalScore === 0 ? 0 : Math.round((score / totalScore) * 100),
  }));

  const topAxis = [...percentages].sort((a, b) => b.score - a.score)[0]?.axis ?? "utilitarian";

  return {
    axisScore,
    topAxis,
    totalScore,
    percentages,
    selectedAnswers,
    answeredCount,
    totalQuestions,
    progressPercent,
  };
}

export function countDominantAxisSelections(selectedAnswers: SelectedAnswer[]) {
  const counts: Record<MoralAxis, number> = {
    utilitarian: 0,
    deontological: 0,
    virtue: 0,
    care: 0,
    autonomy: 0,
    justice: 0,
    sanctity: 0,
  };

  for (const answer of selectedAnswers) {
    const scores = answer.scores;
    const maxScore = Math.max(
      scores.utilitarian ?? -Infinity,
      scores.deontological ?? -Infinity,
      scores.virtue ?? -Infinity,
      scores.care ?? -Infinity,
      scores.autonomy ?? -Infinity,
      scores.justice ?? -Infinity,
      scores.sanctity ?? -Infinity,
    );

    (Object.keys(counts) as MoralAxis[]).forEach((axis) => {
      if ((scores[axis] ?? -Infinity) === maxScore) {
        counts[axis] += 1;
      }
    });
  }

  return counts;
}
