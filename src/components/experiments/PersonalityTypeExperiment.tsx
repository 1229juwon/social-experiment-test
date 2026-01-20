'use client';

import { useState } from 'react';

export default function PersonalityTypeExperiment() {
    const [step, setStep] = useState<'info' | 'quiz' | 'result'>('info');
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [scores, setScores] = useState({ extrovert: 0, introvert: 0, cautious: 0, bold: 0 });
    // extrovert vs introvert, cautious vs bold
    const questions = [
        {
            text: '새 프로젝트가 생겼을 때',
            description: '업무 환경에서의 협업 선호도를 나타냅니다.',
            options: [
                { text: '팀과 함께 아이디어를 나누는 것을 선호한다', scores: { extrovert: 1, introvert: 0, cautious: 0, bold: 0 } },
                { text: '혼자 생각해본 후 피드백을 받는 것을 선호한다', scores: { extrovert: 0, introvert: 1, cautious: 0, bold: 0 } },
            ],
        },
        {
            text: '회의나 팀 활동에서',
            description: '그룹 환경에서의 역할 선호도를 나타냅니다.',
            options: [
                { text: '주도적으로 의견을 제시한다', scores: { extrovert: 1, introvert: 0, cautious: 0, bold: 0 } },
                { text: '충분히 생각한 후 필요할 때만 발언한다', scores: { extrovert: 0, introvert: 1, cautious: 0, bold: 0 } },
            ],
        },
        {
            text: '게임 플레이 스타일',
            description: '협력과 독립성의 차이를 보여줍니다.',
            options: [
                { text: '멀티플레이를 즐기며 협력한다', scores: { extrovert: 1, introvert: 0, cautious: 0, bold: 0 } },
                { text: '싱글플레이에서 전략을 짜며 플레이한다', scores: { extrovert: 0, introvert: 1, cautious: 0, bold: 0 } },
            ],
        },
        {
            text: '의사결정 시 주로',
            description: '신중함 vs 대담함의 차이를 측정합니다.',
            options: [
                { text: '여러 선택지를 신중히 비교 검토한다 (꼼꼼함)', scores: { extrovert: 0, introvert: 0, cautious: 1, bold: 0 } },
                { text: '직관적으로 빠르게 결정한다 (대담함)', scores: { extrovert: 0, introvert: 0, cautious: 0, bold: 1 } },
            ],
        },
        {
            text: '실수에 대해',
            description: '위험 관리 방식과 태도를 보여줍니다.',
            options: [
                { text: '미리 실수를 방지하려고 계획한다', scores: { extrovert: 0, introvert: 0, cautious: 1, bold: 0 } },
                { text: '실패하면서 배우는 것을 선호한다', scores: { extrovert: 0, introvert: 0, cautious: 0, bold: 1 } },
            ],
        },
        {
            text: '새로운 기술 학습',
            description: '혁신성 vs 검증된 방식의 선호도입니다.',
            options: [
                { text: '널리 알려진 검증된 기술을 배운다', scores: { extrovert: 0, introvert: 0, cautious: 1, bold: 0 } },
                { text: '최신 핫한 기술을 먼저 배워본다', scores: { extrovert: 0, introvert: 0, cautious: 0, bold: 1 } },
            ],
        },
        {
            text: '코드 리뷰를 받을 때',
            description: '피드백 수용 방식을 나타냅니다.',
            options: [
                { text: '일대일로 차근차근 설명받는 것이 좋다', scores: { extrovert: 0, introvert: 1, cautious: 1, bold: 0 } },
                { text: '공개적으로 건설적인 비판을 받는 것이 좋다', scores: { extrovert: 1, introvert: 0, cautious: 0, bold: 1 } },
            ],
        },
        {
            text: '마감이 3일 남았을 때',
            description: '압박 상황에서의 반응을 측정합니다.',
            options: [
                { text: '계획을 재검토하고 철저히 준비한다', scores: { extrovert: 0, introvert: 0, cautious: 1, bold: 0 } },
                { text: '최선을 다할 것이라고 확신하고 진행한다', scores: { extrovert: 0, introvert: 0, cautious: 0, bold: 1 } },
            ],
        },
    ];

    const personalityTypes = {
        introvert_cautious: {
            type: '신중한 세부조정가',
            emoji: '🔍',
            color: 'indigo',
            description: '꼼꼼하고 신중한 성향으로 디테일을 중시하는 개발자 유형입니다.',
            fullDescription:
                '당신은 조용하면서도 세밀함이 뛰어나며, 완벽을 추구합니다. 혼자 깊이 있게 생각하고 일하기를 선호하며, 버그를 미리 발견하는 데 탁월합니다.',
            workStyle: [
                '문제를 깊이 있게 분석하고 여러 각도에서 검토',
                '코드 품질과 유지보수성을 중시',
                '체계적인 문서화를 선호',
                '실수를 최소화하기 위해 신중히 계획',
            ],
            strengths: [
                '🎯 버그를 미리 찾아낸다 - 철저한 테스트와 코드 리뷰로 품질 보장',
                '📋 세부사항에 주의를 기울인다 - 엣지 케이스도 놓치지 않음',
                '🔐 안정적인 코드를 작성한다 - 장기 유지보수 가능한 솔루션',
                '📚 문서화를 잘한다 - 팀의 지식 축적에 기여',
            ],
            weaknesses: ['⏰ 의사결정이 너무 오래 걸릴 수 있음', '🚀 새로운 아이디어 실행이 느릴 수 있음', '💬 팀과의 소통이 부족할 수 있음'],
            careerPath: ['시니어 개발자 → 테크리드 (품질 관리)', 'QA 엔지니어 → 테스트 자동화 전문가', '아키텍트 (시스템 설계 전문가)'],
            developmentTips: [
                {
                    title: '⏱️ 의사결정 속도 높이기',
                    description: '80점의 해결책을 빠르게 실행하는 것이 100점의 완벽함을 기다리는 것보다 낫습니다. 시간 제약을 정해두고 결정하세요.',
                },
                {
                    title: '🤝 팀 소통 늘리기',
                    description: '주간 1회 팀 미팅에서 당신의 인사이트를 공유하세요. 당신의 신중함이 팀의 강점입니다.',
                },
                {
                    title: '🎯 완벽주의 관리',
                    description: '완벽함보다는 시의성(timeliness)을 의식하세요. 지속적인 개선이 한 번에 완벽한 것보다 실용적입니다.',
                },
            ],
            teamRole: '품질 보증자, 위험 관리자',
        },
        introvert_bold: {
            type: '침착한 혁신가',
            emoji: '💡',
            color: 'blue',
            description: '독립적이면서 창의적인 개발자 유형입니다.',
            fullDescription:
                '당신은 혼자 깊이 있게 일하면서도 새로운 도전을 두려워하지 않습니다. 독특한 솔루션을 만드는 데 능하며, 팀에 영감을 줄 수 있는 아이디어를 갖고 있습니다.',
            workStyle: [
                '새로운 기술과 아키텍처를 시도하기 좋아함',
                '복잡한 문제를 혼자 해결하는 데 자신감 있음',
                '장기적인 기술 혁신을 생각함',
                '남다른 시각으로 문제를 접근',
            ],
            strengths: [
                '🚀 새로운 기술을 빠르게 학습하고 적용',
                '💻 복잡한 기술적 문제를 독립적으로 해결',
                '🎨 창의적인 솔루션을 제안한다',
                '🔬 기술 실험과 연구를 주도한다',
            ],
            weaknesses: ['👥 팀과의 소통이 부족할 수 있음', '📝 문서화나 공유가 부족할 수 있음', '⚠️ 위험성 검토 없이 새로운 기술 도입'],
            careerPath: ['시니어 개발자 → 기술 리더', '아키텍트 (혁신적 시스템 설계)', '연구원 / 오픈소스 메인테이너'],
            developmentTips: [
                {
                    title: '🤝 팀 소통 강화하기',
                    description: '당신의 아이디어와 기술 인사이트를 팀과 공유하세요. 당신의 창의성은 팀의 혁신을 이끌 수 있습니다.',
                },
                {
                    title: '📚 문서화 습관',
                    description: '복잡한 구현을 문서화하세요. 팀이 당신의 솔루션을 이해하고 발전시킬 수 있습니다.',
                },
                {
                    title: '⚠️ 위험 평가',
                    description: '새로운 기술을 도입할 때 팀과 함께 pros/cons를 검토하세요.',
                },
            ],
            teamRole: '기술 혁신자, 문제 해결사',
        },
        extrovert_cautious: {
            type: '신중한 협력자',
            emoji: '🤝',
            color: 'purple',
            description: '활발하면서도 신중한 리더십을 보여주는 개발자 유형입니다.',
            fullDescription: '당신은 팀과의 소통을 중시하면서도 신중한 판단력을 갖추고 있습니다. 팀의 안정성과 화합을 유지하면서 프로젝트를 진행합니다.',
            workStyle: ['팀과 활발하게 소통하며 진행', '모든 의견을 신중하게 검토', '합의 기반의 의사결정', '팀의 평화와 효율성을 중시'],
            strengths: [
                '👥 팀원들과 좋은 관계를 유지한다',
                '🎯 팀의 목표를 명확하게 이해하고 공유',
                '⚖️ 상충되는 의견을 잘 조율한다',
                '📢 효과적인 커뮤니케이션을 이끈다',
            ],
            weaknesses: ['⏰ 의사결정이 느릴 수 있음 (모두를 설득하려다)', '🚀 급속한 변화에 대응이 느릴 수 있음', '🎨 창의성보다 안정성을 우선시'],
            careerPath: ['시니어 개발자 → 팀 리더 / 매니저', '프로젝트 매니저', '개발팀 리드 (기술 리더십)'],
            developmentTips: [
                {
                    title: '⚡ 의사결정 속도',
                    description: '때로는 빠른 결정도 중요합니다. 80% 확실할 때 결정하고, 나머지는 실행하며 조정하세요.',
                },
                {
                    title: '🚀 리더십 역할 수락',
                    description: '당신의 소통 능력과 신중함은 팀 리더가 되기에 좋은 자질입니다. 리더십 기회를 고려하세요.',
                },
                {
                    title: '💡 창의성 개발',
                    description: '팀의 안정성을 유지하면서도 새로운 아이디어를 장려하는 환경을 만드세요.',
                },
            ],
            teamRole: '팀 조율자, 소통 촉진자',
        },
        extrovert_bold: {
            type: '대담한 리더',
            emoji: '⭐',
            color: 'amber',
            description: '활발하고 도전적인 리더십형 개발자 유형입니다.',
            fullDescription: '당신은 어떤 상황에서도 주도적으로 문제를 해결하고, 팀을 이끌어갑니다. 도전적이면서도 팀의 사기를 올리는 능력이 있습니다.',
            workStyle: ['팀 내에서 주도적 역할 수행', '빠른 의사결정과 실행', '새로운 도전을 주저하지 않음', '팀원들을 동기부여하고 격려'],
            strengths: [
                '🎯 팀의 사기를 높이고 동기부여한다',
                '⚡ 빠른 결정과 행동으로 진행 속도 높임',
                '🚀 새로운 프로젝트와 기술을 적극 추진',
                '💪 어려운 상황에서도 긍정적인 태도 유지',
            ],
            weaknesses: ['🎯 세부사항을 놓칠 수 있음', '⚠️ 충분한 검토 없이 결정할 수 있음', '👂 남의 의견을 충분히 듣지 않을 수 있음'],
            careerPath: ['팀 리더 → 기술 리더 / CTO', '제품 매니저', '스타트업 창업자'],
            developmentTips: [
                {
                    title: '🔍 세부사항 주의',
                    description: '빠른 결정도 중요하지만, 큰 결정 전에는 팀의 신중한 멤버와 함께 검토하세요.',
                },
                {
                    title: '👂 경청 능력',
                    description: '당신의 아이디어만큼 팀원들의 우려와 제안도 중요합니다. 충분한 토론 시간을 갖으세요.',
                },
                {
                    title: '⚡ 위험 관리',
                    description: '도전도 중요하지만, 팀과 함께 실패에 대한 백업 계획을 세우세요.',
                },
            ],
            teamRole: '리더, 동기부여자, 변화의 에이전트',
        },
    };

    const handleAnswer = (scoreData: any) => {
        const newScores = {
            extrovert: scores.extrovert + scoreData.extrovert,
            introvert: scores.introvert + scoreData.introvert,
            cautious: scores.cautious + scoreData.cautious,
            bold: scores.bold + scoreData.bold,
        };
        setScores(newScores);

        if (currentQuestion < questions.length - 1) {
            setCurrentQuestion(currentQuestion + 1);
        } else {
            setStep('result');
        }
    };

    const getPersonalityType = () => {
        const socialAxis = scores.extrovert > scores.introvert ? 'extrovert' : 'introvert';
        const decisionAxis = scores.cautious > scores.bold ? 'cautious' : 'bold';
        return `${socialAxis}_${decisionAxis}` as keyof typeof personalityTypes;
    };

    const handleReset = () => {
        setStep('quiz');
        setCurrentQuestion(0);
        setScores({ extrovert: 0, introvert: 0, cautious: 0, bold: 0 });
    };

    if (step === 'result') {
        const typeKey = getPersonalityType();
        const personality = personalityTypes[typeKey];
        const colorMap = {
            indigo: 'from-indigo-100 to-blue-100 dark:from-indigo-900 dark:to-blue-900',
            blue: 'from-blue-100 to-cyan-100 dark:from-blue-900 dark:to-cyan-900',
            purple: 'from-purple-100 to-pink-100 dark:from-purple-900 dark:to-pink-900',
            amber: 'from-amber-100 to-orange-100 dark:from-amber-900 dark:to-orange-900',
        };

        return (
            <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
                <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">당신의 개발자 성격 유형</h2>

                <div className="space-y-6">
                    <div className={`bg-gradient-to-r ${colorMap[personality.color as keyof typeof colorMap]} p-8 rounded-lg text-center`}>
                        <div className="text-7xl mb-4">{personality.emoji}</div>
                        <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{personality.type}</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-4 text-lg">{personality.description}</p>
                        <p className="text-gray-700 dark:text-gray-300">{personality.fullDescription}</p>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
                        <h4 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">당신의 작업 스타일 🎯</h4>
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {personality.workStyle.map((style, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                                    <span className="text-blue-600 dark:text-blue-400 font-bold">→</span>
                                    <span>{style}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="bg-green-50 dark:bg-green-900 p-6 rounded-lg">
                        <h4 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">당신의 강점 💪</h4>
                        <ul className="space-y-3">
                            {personality.strengths.map((strength, idx) => (
                                <li key={idx} className="flex items-start gap-3 text-gray-700 dark:text-gray-300">
                                    <span className="text-green-600 dark:text-green-400 font-bold min-w-fit">✓</span>
                                    <span>
                                        <strong>{strength.split(' - ')[0]}</strong> - {strength.split(' - ')[1]}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="bg-red-50 dark:bg-red-900 p-6 rounded-lg">
                        <h4 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">개선할 점 ⚠️</h4>
                        <ul className="space-y-2">
                            {personality.weaknesses.map((weakness, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                                    <span className="text-red-600 dark:text-red-400 font-bold">!</span>
                                    <span>{weakness}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="bg-teal-50 dark:bg-teal-900 p-6 rounded-lg">
                        <h4 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">경력 경로 제안 🚀</h4>
                        <ul className="space-y-2">
                            {personality.careerPath.map((path, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                                    <span className="text-teal-600 dark:text-teal-400 font-bold">→</span>
                                    <span>{path}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900 dark:to-orange-900 p-6 rounded-lg">
                        <h4 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">개발 팁 💡</h4>
                        <div className="space-y-4">
                            {personality.developmentTips.map((tip, idx) => (
                                <div key={idx} className="bg-white dark:bg-gray-700 p-4 rounded-lg">
                                    <h5 className="font-bold text-gray-900 dark:text-white mb-2">{tip.title}</h5>
                                    <p className="text-gray-700 dark:text-gray-300 text-sm">{tip.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
                        <h4 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">성격 척도 분석 📊</h4>
                        <div className="space-y-6">
                            <div>
                                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                                    <span className="font-bold">내향적 ← → 외향적</span>
                                    <span className="font-bold">
                                        {scores.introvert > scores.extrovert ? '내향성' : '외향성'} ({Math.max(scores.introvert, scores.extrovert)} 점)
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-4 overflow-hidden">
                                    <div
                                        className="bg-gradient-to-r from-blue-500 to-red-500 h-4 rounded-full transition-all"
                                        style={{
                                            width: `${(scores.extrovert / (scores.extrovert + scores.introvert)) * 100}%`,
                                        }}
                                    ></div>
                                </div>
                                <div className="flex justify-between text-xs text-gray-500 mt-1">
                                    <span>내향 {scores.introvert}</span>
                                    <span>외향 {scores.extrovert}</span>
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                                    <span className="font-bold">신중함 ← → 대담함</span>
                                    <span className="font-bold">
                                        {scores.cautious > scores.bold ? '신중성' : '대담함'} ({Math.max(scores.cautious, scores.bold)} 점)
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-4 overflow-hidden">
                                    <div
                                        className="bg-gradient-to-r from-purple-500 to-orange-500 h-4 rounded-full transition-all"
                                        style={{
                                            width: `${(scores.bold / (scores.cautious + scores.bold)) * 100}%`,
                                        }}
                                    ></div>
                                </div>
                                <div className="flex justify-between text-xs text-gray-500 mt-1">
                                    <span>신중 {scores.cautious}</span>
                                    <span>대담 {scores.bold}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gray-100 dark:bg-gray-700 p-6 rounded-lg">
                        <h4 className="text-lg font-bold mb-3 text-gray-900 dark:text-white">팀에서의 역할 👥</h4>
                        <p className="text-gray-700 dark:text-gray-300 text-center text-lg font-semibold">{personality.teamRole}</p>
                    </div>

                    <button
                        onClick={handleReset}
                        className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white font-bold py-3 rounded-lg transition"
                    >
                        다시 시작
                    </button>
                </div>
            </div>
        );
    }

    const question = questions[currentQuestion];

    if (step === 'info') {
        return (
            <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
                <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white text-center">개발자 성격 유형 진단</h2>

                <div className="space-y-6">
                    <div className="bg-gradient-to-r from-pink-100 to-purple-100 dark:from-pink-900 dark:to-purple-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">📋 이 진단은 무엇인가요?</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-4">개발 업계에서 성공하기 위해 중요한 두 가지 성격 차원을 측정합니다:</p>
                        <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                            <li className="flex items-start gap-2">
                                <span className="text-pink-600 dark:text-pink-400 font-bold">1.</span>
                                <span>
                                    <strong>사회적 성향 (내향 ↔ 외향)</strong>: 팀 협업과 소통 선호도
                                </span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-pink-600 dark:text-pink-400 font-bold">2.</span>
                                <span>
                                    <strong>의사결정 방식 (신중 ↔ 대담)</strong>: 위험 감수와 변화에 대한 태도
                                </span>
                            </li>
                        </ul>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">🎯 진단의 목표</h3>
                        <ul className="space-y-2 text-gray-700 dark:text-gray-300">
                            <li className="flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400">✓</span>
                                <span>당신의 강점과 약점 이해하기</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400">✓</span>
                                <span>팀 내에서의 이상적인 역할 발견하기</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400">✓</span>
                                <span>경력 개발 방향 제시</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400">✓</span>
                                <span>자기계발을 위한 실용적인 팁 제공</span>
                            </li>
                        </ul>
                    </div>

                    <div className="bg-amber-50 dark:bg-amber-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">⚠️ 주의사항</h3>
                        <p className="text-gray-700 dark:text-gray-300">
                            이 진단은 매우 단순화된 성격 모델입니다. 실제 인간의 성격은 훨씬 복잡하며, 이 결과는 오락 목적일 뿐입니다. 당신의 성격은 상황, 경험,
                            감정 상태에 따라 변할 수 있습니다.
                        </p>
                    </div>

                    <button
                        onClick={() => setStep('quiz')}
                        className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white font-bold py-3 rounded-lg transition text-lg"
                    >
                        시작하기 →
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">개발자 성격 유형 진단</h2>
                    <span className="bg-purple-600 text-white px-3 py-1 rounded-full text-sm font-bold">
                        {currentQuestion + 1} / {questions.length}
                    </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                    <div
                        className="bg-gradient-to-r from-pink-600 to-purple-600 h-3 rounded-full transition-all"
                        style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                    ></div>
                </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg mb-8">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{question.text}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">💡 {question.description}</p>
            </div>

            <div className="space-y-3 mb-8">
                {question.options.map((option, idx) => (
                    <button
                        key={idx}
                        onClick={() => handleAnswer(option.scores)}
                        className="w-full text-left bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-900 dark:to-purple-900 hover:from-pink-100 hover:to-purple-100 dark:hover:from-pink-800 dark:hover:to-purple-800 p-4 rounded-lg transition border-2 border-transparent hover:border-purple-500"
                    >
                        <p className="text-gray-900 dark:text-white font-semibold">{option.text}</p>
                    </button>
                ))}
            </div>

            <div className="text-center text-sm text-gray-500 dark:text-gray-400">각 답변은 당신의 성격 차원을 형성합니다. 직관을 따라 선택하세요.</div>
        </div>
    );
}
