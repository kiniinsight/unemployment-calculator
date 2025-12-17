// src/utils/calculator.ts

const MIN_WAGE_2025 = 10030; 
const WORK_HOURS = 8; 
const LOWER_LIMIT = MIN_WAGE_2025 * WORK_HOURS * 0.8; // 약 64,192원
const UPPER_LIMIT = 66000; 

export const getDuration = (age: number, periodYears: number): number => {
  const isOld = age >= 50;
  if (periodYears < 1) return 120; 
  if (periodYears < 3) return isOld ? 180 : 150; 
  if (periodYears < 5) return isOld ? 210 : 180; 
  if (periodYears < 10) return isOld ? 240 : 210; 
  return isOld ? 270 : 240; 
};

export const calculateBenefit = (
  age: number,
  periodYears: number,
  avgMonthlySalary: number,
  annualBonus: number = 0 // ✅ [추가] 연간 상여금/연차수당 총액 (기본값 0)
) => {
  // 1. 월 평균 소득 재계산 (기본 월급 + 상여금의 1/12)
  // 법적 로직: (3개월치 월급 + 1년치 상여금 * 3/12) / 3개월 일수
  // 수학적으로 약분하면: 월급 + (연간상여금 / 12) 와 거의 동일
  const adjustedMonthlyIncome = avgMonthlySalary + (annualBonus / 12);

  // 2. 평균 일급 계산 
  let dailyWage = adjustedMonthlyIncome / 30;
  
  // 3. 구직급여일액 (60%)
  let benefitWage = dailyWage * 0.6;

  // 4. 상한/하한 적용
  if (benefitWage > UPPER_LIMIT) benefitWage = UPPER_LIMIT;
  if (benefitWage < LOWER_LIMIT) benefitWage = LOWER_LIMIT;

  const duration = getDuration(age, periodYears);
  const totalAmount = Math.floor(benefitWage * duration);

  return {
    dailyAmount: Math.floor(benefitWage), 
    duration, 
    totalAmount,
    // 사용자가 얼마나 더 받게 되었는지 보여주기 위해 원본 월급 기준 계산값도 비교용으로 리턴 가능
    isCapped: benefitWage === UPPER_LIMIT, // 상한액에 걸렸는지 여부
  };
};
