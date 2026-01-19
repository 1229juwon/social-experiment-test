'use client';

interface ExperimentSelectorProps {
  onSelect: (experiment: string) => void;
}

export default function ExperimentSelector({ onSelect }: ExperimentSelectorProps) {
  const experiments = [
    {
      id: 'conformity',
      title: '동조 실험',
      description: 'Asch의 동조 실험을 재현합니다. 집단의 의견에 개인의 판단이 어떻게 영향받는지 체험해보세요.',
      icon: '👥',
    },
    {
      id: 'bystander',
      title: '방관자 효과',
      description: '긴급 상황에서 주변에 사람이 많을수록 도움 행동이 감소하는 현상을 경험해봅니다.',
      icon: '🚨',
    },
    {
      id: 'authority',
      title: '권위에 대한 복종',
      description: 'Milgram의 복종 실험에서 권위자의 지시에 어떻게 복종하는지 알아봅니다.',
      icon: '⚡',
    },
    {
      id: 'halo',
      title: '하로 효과',
      description: '한 가지 긍정적인 특성이 전체 평가에 미치는 영향을 알아봅니다.',
      icon: '✨',
    },
    {
      id: 'confirmation',
      title: '확인 편향',
      description: '자신의 믿음을 확인하는 정보만 찾고 반박하는 정보는 무시하는 경향을 체험합니다.',
      icon: '🔍',
    },
    {
      id: 'anchoring',
      title: '앵커링 효과',
      description: '처음 제시된 숫자가 이후 판단에 미치는 영향을 알아봅니다.',
      icon: '⚓',
    },
    {
      id: 'framing',
      title: '프레이밍 효과',
      description: '같은 정보도 표현 방식에 따라 의사결정이 달라지는 현상을 경험합니다.',
      icon: '🎯',
    },
    {
      id: 'stanford',
      title: '스탠포드 감옥 실험',
      description: '역할이 개인의 행동에 미치는 영향을 알아봅니다.',
      icon: '🏢',
    },
    {
      id: 'polarization',
      title: '극성화',
      description: '같은 생각의 사람들과 모일 때 의견이 극단화되는 현상을 경험합니다.',
      icon: '🌊',
    },
    {
      id: 'risk',
      title: '위험 감수 성향',
      description: '개발자로서 당신의 위험 감수 성향을 알아봅니다. 안정성과 도전의 균형을 찾아보세요.',
      icon: '🎮',
    },
    {
      id: 'personality',
      title: '개발자 성격 유형',
      description: '당신의 성격 유형을 알아보고 개발자로서의 강점과 개선점을 찾아봅니다.',
      icon: '🧠',
    },
  ];

  return (
    <div className="grid md:grid-cols-3 gap-6 max-w-7xl mx-auto">
      {experiments.map((exp) => (
        <div
          key={exp.id}
          onClick={() => onSelect(exp.id)}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-lg hover:shadow-xl transition cursor-pointer p-6 hover:scale-105 transform"
        >
          <div className="text-5xl mb-4">{exp.icon}</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
            {exp.title}
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm">
            {exp.description}
          </p>
          <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg transition">
            실험 시작
          </button>
        </div>
      ))}
    </div>
  );
}
