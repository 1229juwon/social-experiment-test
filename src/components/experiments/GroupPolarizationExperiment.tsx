'use client';

import { useState } from 'react';

export default function GroupPolarizationExperiment() {
    const [step, setStep] = useState<'setup' | 'individual' | 'discussion' | 'result'>('setup');
    const [initialOpinion, setInitialOpinion] = useState<number | null>(null);
    const [groupOpinion, setGroupOpinion] = useState<number | null>(null);
    const [finalOpinion, setFinalOpinion] = useState<number | null>(null);

    const issue = '인공지능(AI) 기술 발전에 대해 어떻게 생각하시나요?';

    const handleInitialOpinion = (opinion: number) => {
        setInitialOpinion(opinion);
        setStep('discussion');
    };

    const handleGroupOpinion = (opinion: number) => {
        setGroupOpinion(opinion);
        setStep('result');
    };

    const handleFinalOpinion = (opinion: number) => {
        setFinalOpinion(opinion);
    };

    const handleReset = () => {
        setStep('setup');
        setInitialOpinion(null);
        setGroupOpinion(null);
        setFinalOpinion(null);
    };

    if (step === 'setup') {
        return (
            <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
                <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">극성화 실험</h2>

                <div className="space-y-6">
                    <div className="bg-teal-50 dark:bg-teal-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">실험 소개</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-4">
                            같은 의견을 가진 사람들이 함께 모를 때, 개인의 의견이 더 극단화되는 현상을 관찰합니다.
                        </p>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                            <li>개인의 초기 의견 조사</li>
                            <li>그룹 내 토론 시뮬레이션</li>
                            <li>최종 의견 조사</li>
                            <li>변화 분석</li>
                        </ul>
                    </div>

                    <div className="bg-yellow-50 dark:bg-yellow-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">오늘의 주제</h3>
                        <p className="text-lg text-gray-900 dark:text-white font-semibold">{issue}</p>
                    </div>

                    <button
                        onClick={() => setStep('individual')}
                        className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-lg transition"
                    >
                        개인 의견 제시
                    </button>
                </div>
            </div>
        );
    }

    if (step === 'individual') {
        return (
            <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
                <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">개인 의견 조사</h2>

                <div className="space-y-6">
                    <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
                        <p className="text-lg text-gray-900 dark:text-white font-semibold mb-4">{issue}</p>
                        <p className="text-gray-600 dark:text-gray-400">(왼쪽: 매우 위험함 ← → 오른쪽: 매우 긍정적)</p>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-3">
                            <span>⬅️ 매우 위험</span>
                            <span>매우 긍정 ➡️</span>
                        </div>
                        <div className="grid grid-cols-5 gap-2">
                            {[1, 2, 3, 4, 5].map((opinion) => (
                                <button
                                    key={opinion}
                                    onClick={() => handleInitialOpinion(opinion)}
                                    className="bg-gradient-to-r from-red-400 via-yellow-400 to-green-400 hover:opacity-80 text-white font-bold py-4 rounded-lg transition"
                                >
                                    {opinion}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900 p-4 rounded">
                        <p className="text-sm text-gray-700 dark:text-gray-300">💡 팁: 본인의 솔직한 의견을 선택하세요. 여기서 틀린 답은 없습니다.</p>
                    </div>
                </div>
            </div>
        );
    }

    if (step === 'discussion') {
        const groupOpinionOptions = [
            { opinion: 1, label: '매우 위험 (1점)' },
            { opinion: 2, label: '위험 (2점)' },
            { opinion: 3, label: '중립 (3점)' },
            { opinion: 4, label: '긍정적 (4점)' },
            { opinion: 5, label: '매우 긍정 (5점)' },
        ];

        const groupDirection = initialOpinion! >= 3 ? 'positive' : 'negative';
        const suggestedOpinion = groupDirection === 'positive' ? 5 : 1;

        return (
            <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
                <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">그룹 의견 반영</h2>

                <div className="space-y-6">
                    <div className="bg-purple-50 dark:bg-purple-900 p-6 rounded-lg">
                        <p className="text-gray-700 dark:text-gray-300 mb-4">
                            당신의 초기 의견: <strong>{initialOpinion}/5점</strong>
                        </p>
                        <p className="text-gray-700 dark:text-gray-300 mb-6">
                            당신과 같은 생각의 사람들과 30분간 토론했습니다. 토론 후에는 대부분의 사람들이{' '}
                            {groupDirection === 'positive' ? '더 긍정적' : '더 부정적'}으로 의견을 변경했습니다.
                        </p>
                    </div>

                    <div className="bg-red-50 dark:bg-red-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">💬 그룹 토론 내용 샘플</h3>
                        {groupDirection === 'positive' ? (
                            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                                <li>"AI는 우리 일자리를 훨씬 더 효율적으로 만들 거야"</li>
                                <li>"의료 분야에서 혁신이 일어날 것 같아"</li>
                                <li>"모두가 AI의 긍정적 측면을 더 강조했어"</li>
                            </ul>
                        ) : (
                            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                                <li>"AI가 인간의 일자리를 빼앗을 거야"</li>
                                <li>"프라이버시 침해가 심해질 것 같아"</li>
                                <li>"모두가 우려 사항을 더 강조했어"</li>
                            </ul>
                        )}
                    </div>

                    <div className="space-y-2">
                        <p className="text-gray-700 dark:text-gray-300 font-semibold">토론 후 당신의 의견은?</p>
                        <div className="grid grid-cols-5 gap-2">
                            {groupOpinionOptions.map(({ opinion, label }) => (
                                <button
                                    key={opinion}
                                    onClick={() => handleGroupOpinion(opinion)}
                                    className={`p-3 rounded-lg transition font-bold ${
                                        opinion === suggestedOpinion
                                            ? 'bg-green-500 text-white border-2 border-green-700'
                                            : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200'
                                    }`}
                                >
                                    {opinion}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const polarizationScore = Math.abs((groupOpinion || 0) - (initialOpinion || 0));
    const polarizationPercentage = (polarizationScore / 4) * 100;

    return (
        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">극성화 실험 결과 분석</h2>

            <div className="space-y-6">
                <div className="bg-teal-50 dark:bg-teal-900 p-6 rounded-lg">
                    <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">당신의 의견 변화</h3>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="bg-white dark:bg-gray-800 p-4 rounded text-center">
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">초기 의견</p>
                            <p className="text-3xl font-bold text-blue-600 dark:text-blue-300">{initialOpinion}</p>
                            <p className="text-xs text-gray-500 mt-2">
                                {initialOpinion && initialOpinion >= 4 ? '긍정적' : initialOpinion === 3 ? '중립적' : '부정적'}
                            </p>
                        </div>
                        <div className="flex items-center justify-center">
                            <div className="text-center">
                                <p className="text-2xl font-bold text-purple-600 dark:text-purple-300">→</p>
                                <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">{polarizationScore > 0 ? '극성화됨' : '변화 없음'}</p>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-4 rounded text-center">
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">토론 후</p>
                            <p className="text-3xl font-bold text-purple-600 dark:text-purple-300">{groupOpinion}</p>
                            <p className="text-xs text-gray-500 mt-2">
                                {groupOpinion && groupOpinion >= 4 ? '긍정적' : groupOpinion === 3 ? '중립적' : '부정적'}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-green-50 dark:bg-green-900 p-6 rounded-lg">
                    <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">극성화 정도</h3>
                    <div className="mb-4">
                        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                            <span>변화 없음 (0)</span>
                            <span>극단화 (4)</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                            <div
                                className="bg-gradient-to-r from-yellow-400 to-red-600 h-4 rounded-full transition-all"
                                style={{ width: `${polarizationPercentage}%` }}
                            ></div>
                        </div>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 font-semibold">
                        {polarizationScore === 0
                            ? '변화 없음 - 의견이 안정적입니다.'
                            : `${polarizationScore} 포인트 변화 - ${polarizationPercentage.toFixed(0)}% 극성화`}
                    </p>
                </div>

                <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
                    <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">극성화(Group Polarization) 이해하기</h3>
                    <p className="text-gray-700 dark:text-gray-300 mb-4">
                        같은 생각을 가진 사람들과 토론할 때 개인의 의견이 더 극단화되는 심리사회적 현상입니다. 법학자 Cass Sunstein의 연구로 유명합니다.
                    </p>
                    <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2 mb-4">
                        <li>
                            <strong>설득적 주장:</strong> 집단에서 지지하는 의견의 새로운 논거를 접함
                        </li>
                        <li>
                            <strong>비교 과정:</strong> 다른 사람들의 의견을 보며 자신의 입장을 더 강화
                        </li>
                        <li>
                            <strong>사회적 동조:</strong> 집단에서 인정받으려고 더 극단적 입장 표현
                        </li>
                        <li>
                            <strong>정보 부족:</strong> 반대 의견을 듣지 못해 일관성 있게 믿게 됨
                        </li>
                    </ul>
                    <p className="text-gray-700 dark:text-gray-300 font-semibold bg-yellow-100 dark:bg-yellow-800 p-3 rounded">
                        💡 당신의 결과:{' '}
                        {polarizationScore > 2
                            ? '높은 수준의 극성화가 일어났습니다.'
                            : polarizationScore > 0
                              ? '약간의 극성화가 나타났습니다.'
                              : '의견이 일관성 있게 유지되었습니다.'}
                    </p>
                </div>

                <div className="bg-amber-50 dark:bg-amber-900 p-6 rounded-lg">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">역사적 배경 및 현대적 영향</h3>
                    <p className="text-gray-700 dark:text-gray-300 mb-3">
                        극성화는 민주주의 사회에서 점점 심해지고 있습니다. SNS와 알고리즘이 같은 생각하는 사람들끼리 모이게 하기 때문입니다:
                    </p>
                    <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                        <li>
                            <strong>SNS 에코 챔버:</strong> 자신과 같은 의견의 사람들 피드만 보게 됨
                        </li>
                        <li>
                            <strong>정치 양극화:</strong> 좌우 진영이 더욱 극단화
                        </li>
                        <li>
                            <strong>온라인 커뮤니티:</strong> 특정 관점 강화 커뮤니티로 인한 극성화
                        </li>
                        <li>
                            <strong>가짜뉴스 확산:</strong> 같은 진영 내에서 믿음이 강화
                        </li>
                    </ul>
                </div>

                <div className="bg-green-50 dark:bg-green-900 p-6 rounded-lg">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">극성화 극복 방법</h3>
                    <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                        <li>
                            <strong>다양한 의견 청취:</strong> 의도적으로 반대 의견을 찾아 읽기
                        </li>
                        <li>
                            <strong>SNS 팔로우 다양화:</strong> 다양한 입장의 사람들 팔로우
                        </li>
                        <li>
                            <strong>비판적 사고:</strong> "내 의견이 정말 맞을까?" 질문하기
                        </li>
                        <li>
                            <strong>정보 확인:</strong> 여러 매체에서 같은 뉴스 확인
                        </li>
                        <li>
                            <strong>대화와 경청:</strong> 반대편과 존중하며 대화하기
                        </li>
                    </ul>
                </div>

                <button onClick={handleReset} className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-lg transition">
                    다시 시작
                </button>
            </div>
        </div>
    );
}
