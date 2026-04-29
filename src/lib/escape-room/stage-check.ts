import { getCookie, getLocalStorage, getSessionStorage, setCookie, setLocalStorage, setSessionStorage } from './storage';

export function isStageCompleted(stage: number): boolean {
  switch (stage) {
    case 1: return getCookie('stage1_answer') === 'start';
    case 2: return getLocalStorage('stage2_answer') === 'hidden';
    case 3: return getCookie('stage3_answer') === 'escape';
    case 4: return getSessionStorage('stage4_answer') === 'unescape';
    case 5: return getCookie('stage5_answer') === 'wrong';
    case 6: {
      return getLocalStorage('stage6_answer') !== null;
    }
    case 7: return getCookie('stage7_answer') === 'fix';
    default: return false;
  }
}

export function getCurrentStage(): number {
  for (let i = 1; i <= 7; i++) {
    if (!isStageCompleted(i)) return i;
  }
  return 8;
}

export function validateAnswer(stage: number, answer: string): boolean {
  const normalized = answer.trim().toLowerCase();
  switch (stage) {
    case 1: return normalized === 'start';
    case 2: return normalized === 'hidden';
    case 3: return normalized === 'escape';
    case 4: return normalized === 'unescape';
    case 5: return normalized === 'wrong';
    case 6: return answer.trim() === new Date().getHours().toString();
    case 7: return normalized === 'fix';
    default: return false;
  }
}

export function advanceStage(stage: number, answer: string) {
  const normalized = answer.trim().toLowerCase();
  switch (stage) {
    case 1: setCookie('stage1_answer', normalized, 7); break;
    case 2: setLocalStorage('stage2_answer', normalized); break;
    case 3: setCookie('stage3_answer', normalized, 7); break;
    case 4: setSessionStorage('stage4_answer', normalized); break;
    case 5: setCookie('stage5_answer', normalized, 7); break;
    case 6: setLocalStorage('stage6_answer', answer.trim()); break;
    case 7: {
      setCookie('stage7_answer', normalized, 7);
      setCookie('escape_complete', 'true', 7);
      break;
    }
  }
}