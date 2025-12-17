// src/app/page.tsx

'use client';

import { useState } from 'react';
import { calculateBenefit } from '@/utils/calculator';
import { Calculator, RefreshCcw, PlusCircle } from 'lucide-react'; // 아이콘 추가

export default function Home() {
  const [step, setStep] = useState<'INPUT' | 'RESULT'>('INPUT');
  const [age, setAge] = useState<string>('');
  const [period, setPeriod] = useState<string>('');
  const [salary, setSalary] = useState<string>('');
  
  // ✅ [추가] 상여금 관련 상태
  const [showBonus, setShowBonus] = useState(false); // 입력창 토글용
  const [bonus, setBonus] = useState<string>(''); // 연간 총 상여금

  const [result, setResult] = useState<{ dailyAmount: number; duration: number; totalAmount: number; isCapped: boolean } | null>(null);

  const handleCalculate = () => {
    if (!age || !period || !salary) {
      alert('필수 정보를 입력해주세요!');
      return;
    }

    const res = calculateBenefit(
      parseInt(age),
      parseFloat(period),
      parseInt(salary) * 10000,
      bonus ? parseInt(bonus) * 10000 : 0 // 상여금 있으면 포함
    );
    setResult(res);
    setStep('RESULT');
  };

  // ... (reset 함수 등 동일)
  const handleReset = () => {
      setStep('INPUT');
      setResult(null);
      setBonus('');
      setShowBonus(false);
  };
  
  const formatMoney = (money: number) => new Intl.NumberFormat('ko-KR').format(money);

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 font-sans text-gray-800">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
        
        {/* 헤더 */}
        <div className="bg-blue-600 p-6 text-white text-center">
          <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
            <Calculator size={24} />
            실업급여 정밀 계산기
          </h1>
          <p className="text-blue-100 text-sm mt-1 opacity-90">
            2025년 최저임금 + 상여금 반영
          </p>
        </div>

        {/* 본문 */}
        <div className="p-8">
          {step === 'INPUT' ? (
            <div className="flex flex-col gap-5">
              
              {/* 기존 입력 폼 (나이, 기간, 월급) - 생략 없이 그대로 유지 */}
              <div>
                <label className="block text-sm font-bold text-gray-500 mb-2">현재 만 나이</label>
                <div className="relative">
                   <input type="number" value={age} onChange={(e)=>setAge(e.target.value)} placeholder="예: 32" className="w-full p-4 bg-gray-50 rounded-xl text-lg font-bold outline-none focus:ring-2 focus:ring-blue-500 transition-all"/>
                   <span className="absolute right-4 top-4 text-gray-400 font-bold">세</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-500 mb-2">고용보험 가입기간</label>
                <div className="relative">
                   <input type="number" value={period} onChange={(e)=>setPeriod(e.target.value)} placeholder="예: 3" className="w-full p-4 bg-gray-50 rounded-xl text-lg font-bold outline-none focus:ring-2 focus:ring-blue-500 transition-all"/>
                   <span className="absolute right-4 top-4 text-gray-400 font-bold">년</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-500 mb-2">세전 월 평균 급여</label>
                <div className="relative">
                   <input type="number" value={salary} onChange={(e)=>setSalary(e.target.value)} placeholder="예: 300" className="w-full p-4 bg-gray-50 rounded-xl text-lg font-bold outline-none focus:ring-2 focus:ring-blue-500 transition-all"/>
                   <span className="absolute right-4 top-4 text-gray-400 font-bold">만원</span>
                </div>
              </div>

              {/* ✅ [추가] 상여금 토글 섹션 */}
              <div className="pt-2">
                <button 
                    onClick={() => setShowBonus(!showBonus)}
                    className="flex items-center gap-2 text-sm text-blue-600 font-bold hover:underline mb-3"
                >
                    <PlusCircle size={16} />
                    상여금이나 연차수당이 있나요?
                </button>

                {showBonus && (
                    <div className="animate-fade-in bg-blue-50 p-4 rounded-xl border border-blue-100">
                        <label className="block text-sm font-bold text-blue-800 mb-2">
                            지난 1년간 받은 총액 (보너스+수당)
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                value={bonus}
                                onChange={(e) => setBonus(e.target.value)}
                                placeholder="예: 400"
                                className="w-full p-3 bg-white rounded-lg text-lg font-bold outline-none focus:ring-2 focus:ring-blue-500 border border-blue-200"
                            />
                            <span className="absolute right-4 top-3 text-gray-400 font-bold">만원</span>
                        </div>
                        <p className="text-xs text-blue-500 mt-2 leading-tight">
                            * 이 금액이 포함되면 평균임금이 올라가서 실업급여를 더 받을 수 있어요!
                        </p>
                    </div>
                )}
              </div>

              <button
                onClick={handleCalculate}
                className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg mt-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
              >
                숨은 돈까지 찾아서 조회하기
              </button>
            </div>
          ) : (
            // 결과 화면
            <div className="text-center animate-fade-in">
              <div className="mb-6">
                <p className="text-gray-500 font-medium mb-1">한 달에 약</p>
                <h2 className="text-5xl font-black text-blue-600 tracking-tight">
                  {formatMoney(result!.dailyAmount * 30)}원
                </h2>
                {result!.isCapped && (
                    <span className="inline-block mt-2 px-3 py-1 bg-gray-100 text-gray-500 text-xs rounded-full font-bold">
                        최대 상한액 도달 (Max)
                    </span>
                )}
              </div>

              <div className="bg-gray-50 rounded-2xl p-5 mb-6 text-left space-y-3 border border-gray-100">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 text-sm">총 예상 수급액</span>
                  <span className="font-bold text-lg text-gray-800">{formatMoney(result!.totalAmount)}원</span>
                </div>
                <div className="h-px bg-gray-200 my-2"></div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">수급 기간</span>
                  <span className="font-medium">{result!.duration}일 ({result!.duration / 30}개월)</span>
                </div>
                {/* 상여금 입력했을 때만 생색내기 */}
                {bonus && (
                     <div className="flex justify-between text-blue-600">
                        <span className="text-xs font-bold bg-blue-100 px-2 py-0.5 rounded">상여금 반영됨</span>
                        <span className="text-xs font-bold">평균임금 ↑</span>
                    </div>
                )}
              </div>

              <button
                onClick={handleReset}
                className="w-full flex items-center justify-center gap-2 bg-gray-100 text-gray-600 py-3 rounded-xl font-bold hover:bg-gray-200 transition-colors"
              >
                <RefreshCcw size={18} />
                다시 계산하기
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}