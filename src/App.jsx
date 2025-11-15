/**
 * Main App Component - Redesigned
 * Orchestrates the portfolio calculator application
 */

import React from 'react';
import { usePortfolioCalculator } from './hooks/usePortfolioCalculator';
import { 
  Header, 
  Summary, 
  CapitalChart, 
  EarningChart, 
  TradingTable,
  InitialSetupForm,
  DailyGuidance,
  LogTradeModal
} from './components';

function App() {
  const {
    // State
    startDate,
    targetType,
    targetValue,
    initialCapital,
    risk,
    reward,
    capitalUsagePercent,
    planGenerated,
    result,
    showLogTradeModal,
    trades,
    
    // Setters
    setStartDate,
    setTargetType,
    setTargetValue,
    setInitialCapital,
    setRisk,
    setReward,
    setCapitalUsagePercent,
    setShowLogTradeModal,
    
    // Methods
    resetApp,
    generatePlan,
    logTrade,
    getDailyGuidance,
  } = usePortfolioCalculator();

  const dailyGuidance = getDailyGuidance();
  const currentCapital = result?.actual?.finalCapital || Number(initialCapital) || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-7xl">
        <Header onReset={resetApp} />

        <div className="mt-4 sm:mt-8 space-y-4 sm:space-y-6">
          {/* Show Initial Setup Form only if plan not generated */}
          {!planGenerated && (
            <InitialSetupForm
              startDate={startDate}
              targetType={targetType}
              targetValue={targetValue}
              initialCapital={initialCapital}
              risk={risk}
              reward={reward}
              capitalUsagePercent={capitalUsagePercent}
              onStartDateChange={setStartDate}
              onTargetTypeChange={setTargetType}
              onTargetValueChange={setTargetValue}
              onInitialCapitalChange={setInitialCapital}
              onRiskChange={setRisk}
              onRewardChange={setReward}
              onCapitalUsagePercentChange={setCapitalUsagePercent}
              onGeneratePlan={generatePlan}
            />
          )}

          {/* Show Daily Guidance and Results after plan is generated */}
          {planGenerated && (
            <>
              <DailyGuidance guidance={dailyGuidance} />
              
              {result && (
                <>
                  <Summary result={result} targetType={targetType} />
                  {targetType === 'capital' ? (
                    <CapitalChart data={result.mergedRows} />
                  ) : (
                    <EarningChart data={result.mergedRows} />
                  )}
                  <TradingTable 
                    rows={result.actual.rows.filter(row => row.profit !== 0 || row.used > 0)} 
                    onLogTrade={() => setShowLogTradeModal(true)} 
                  />
                </>
              )}
            </>
          )}
        </div>

        {/* Log Trade Modal */}
        <LogTradeModal
          isOpen={showLogTradeModal}
          onClose={() => setShowLogTradeModal(false)}
          onLogTrade={logTrade}
          initialCapital={initialCapital}
          currentCapital={currentCapital}
          capitalUsagePercent={capitalUsagePercent}
          risk={risk}
          reward={reward}
          existingTrades={trades}
        />
      </div>
    </div>
  );
}

export default App;
