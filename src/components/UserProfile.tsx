'use client';

export default function UserProfile() {
  const userProfile = {
    name: '이태양',
    birthDate: '2000년 2월 11일',
    age: 25,
    job: '개발자',
    personality: '소심하지만 꼼꼼한 편',
    hobby: '게임',
  };

  return (
    <div className="bg-gradient-to-r from-indigo-100 to-purple-100 dark:from-indigo-900 dark:to-purple-900 rounded-lg shadow p-4 mb-8">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
            👤 {userProfile.name} 님
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm text-gray-700 dark:text-gray-300">
            <div>
              <span className="font-semibold">나이:</span> {userProfile.age}세
            </div>
            <div>
              <span className="font-semibold">직업:</span> {userProfile.job}
            </div>
            <div>
              <span className="font-semibold">취미:</span> {userProfile.hobby}
            </div>
            <div className="col-span-2 md:col-span-3">
              <span className="font-semibold">성격:</span> {userProfile.personality}
            </div>
          </div>
        </div>
        <div className="text-5xl">🎮💻</div>
      </div>
    </div>
  );
}
