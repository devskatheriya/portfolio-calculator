/**
 * Main App Component
 * Orchestrates the portfolio calculator application
 */

import React from 'react';
import { usePortfolioCalculator } from './hooks/usePortfolioCalculator';
import { Header, InputForm, Summary, CapitalChart, TradingTable } from './components';

function App() {
  const {
    data,
    initialCapital,
    targetCapital,
    risk,
    reward,
    result,
    setInitialCapital,
    setTargetCapital,
    setRisk,
    setReward,
    updateData,
    resetApp,
    calculate,
    handleCellEdit,
  } = usePortfolioCalculator();

  const handleStartDateChange = (value) => {
    updateData({ ...data, startDate: value });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <Header onReset={resetApp} />

        <div className="mt-8 space-y-6">
          <InputForm
            startDate={data.startDate}
            initialCapital={initialCapital}
            targetCapital={targetCapital}
            risk={risk}
            reward={reward}
            onStartDateChange={handleStartDateChange}
            onInitialCapitalChange={setInitialCapital}
            onTargetCapitalChange={setTargetCapital}
            onRiskChange={setRisk}
            onRewardChange={setReward}
            onCalculate={() => calculate()}
          />

          {result && (
            <>
              <Summary result={result} />
              <CapitalChart data={result.mergedRows} />
              <TradingTable rows={result.actual.rows} onCellEdit={handleCellEdit} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
