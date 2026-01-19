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
  ];

  return (
    <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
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
          <p className="text-gray-600 dark:text-gray-300 mb-4">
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
