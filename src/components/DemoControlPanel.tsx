import React, { useState, useEffect } from 'react';
import { DEMO_CONFIG, DEMO_SCENARIOS, DEMO_USERS, DEMO_REPORTS, DEMO_ZONE_ALERTS } from '../config/demo';
import { useUser } from '../contexts/UserContext';

interface DemoControlPanelProps {
  onTriggerScenario?: (scenario: string) => void;
  onSwitchUser?: (user: any) => void;
}

export const DemoControlPanel: React.FC<DemoControlPanelProps> = ({
  onTriggerScenario,
  onSwitchUser
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentScenario, setCurrentScenario] = useState<string | null>(null);
  const [scenarioStep, setScenarioStep] = useState(0);
  const { user } = useUser();

  const triggerScenario = (scenarioKey: string) => {
    setCurrentScenario(scenarioKey);
    setScenarioStep(0);
    onTriggerScenario?.(scenarioKey);
    
    // Auto-progress through scenario steps
    const scenario = DEMO_SCENARIOS[scenarioKey as keyof typeof DEMO_SCENARIOS];
    if (scenario) {
      let step = 0;
      const interval = setInterval(() => {
        step++;
        if (step >= scenario.steps.length) {
          clearInterval(interval);
          setCurrentScenario(null);
          setScenarioStep(0);
        } else {
          setScenarioStep(step);
        }
      }, DEMO_CONFIG.TIMING.AUTO_PROGRESS);
    }
  };

  if (!DEMO_CONFIG.DEMO_MODE) return null;

  return (
    <>
      {/* Demo Control Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-20 right-4 md:bottom-4 z-50 bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-full shadow-lg transition-all duration-200"
        title="Demo Controls"
      >
        🎭
      </button>

      {/* Demo Control Panel */}
      {isOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="fixed bottom-32 right-4 md:bottom-16 w-80 bg-white rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto">
            <div className="p-4 border-b bg-purple-600 text-white rounded-t-lg">
              <h3 className="font-bold text-lg">🎭 Demo Control Panel</h3>
              <p className="text-purple-100 text-sm">Hackathon Presentation Mode</p>
            </div>

            <div className="p-4 space-y-4">
              {/* Current User */}
              <div className="bg-gray-50 p-3 rounded-lg">
                <h4 className="font-semibold text-sm text-gray-700 mb-2">Current Demo User</h4>
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">{user?.avatar || '👤'}</span>
                  <div>
                    <div className="font-medium text-sm">{user?.name}</div>
                    <div className="text-xs text-gray-500">{user?.role}</div>
                  </div>
                </div>
              </div>

              {/* Switch User */}
              <div>
                <h4 className="font-semibold text-sm text-gray-700 mb-2">Switch Demo User</h4>
                <div className="space-y-2">
                  {Object.entries(DEMO_USERS).map(([key, demoUser]) => (
                    <button
                      key={key}
                      onClick={() => onSwitchUser?.(demoUser)}
                      className={`w-full flex items-center space-x-2 p-2 rounded-lg text-left transition-colors ${
                        user?.id === demoUser.id
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                    >
                      <span className="text-lg">{demoUser.avatar}</span>
                      <div>
                        <div className="font-medium text-sm">{demoUser.name}</div>
                        <div className="text-xs text-gray-500 capitalize">{demoUser.role}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Demo Scenarios */}
              <div>
                <h4 className="font-semibold text-sm text-gray-700 mb-2">Demo Scenarios</h4>
                <div className="space-y-2">
                  {Object.entries(DEMO_CONFIG.SCENARIOS).map(([key, scenarioKey]) => {
                    const scenario = DEMO_SCENARIOS[scenarioKey as keyof typeof DEMO_SCENARIOS];
                    return (
                      <button
                        key={key}
                        onClick={() => triggerScenario(scenarioKey)}
                        disabled={currentScenario === scenarioKey}
                        className={`w-full p-3 rounded-lg text-left transition-colors ${
                          currentScenario === scenarioKey
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-blue-50 hover:bg-blue-100 text-blue-700'
                        }`}
                      >
                        <div className="font-medium text-sm">{scenario?.title}</div>
                        <div className="text-xs text-gray-500">
                          {scenario?.steps.length} steps • {Math.round((scenario?.duration || 0) / 1000)}s
                        </div>
                        {currentScenario === scenarioKey && (
                          <div className="mt-2 text-xs">
                            Step {scenarioStep + 1}/{scenario?.steps.length}: {scenario?.steps[scenarioStep]?.title}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Stats */}
              <div className="bg-green-50 p-3 rounded-lg">
                <h4 className="font-semibold text-sm text-green-700 mb-2">Demo Stats</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>Reports: {DEMO_REPORTS.length}</div>
                  <div>Alerts: {DEMO_ZONE_ALERTS.length}</div>
                  <div>Users: {Object.keys(DEMO_USERS).length}</div>
                  <div>Scenarios: {Object.keys(DEMO_SCENARIOS).length}</div>
                </div>
              </div>

              {/* Demo Tips */}
              <div className="bg-yellow-50 p-3 rounded-lg">
                <h4 className="font-semibold text-sm text-yellow-700 mb-2">💡 Presentation Tips</h4>
                <ul className="text-xs text-yellow-600 space-y-1">
                  <li>• Start with flood scenario for impact</li>
                  <li>• Switch users to show different perspectives</li>
                  <li>• Highlight real-time collaboration</li>
                  <li>• End with the social impact vision</li>
                </ul>
              </div>
            </div>

            <div className="p-3 border-t bg-gray-50 rounded-b-lg">
              <button
                onClick={() => setIsOpen(false)}
                className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors"
              >
                Close Panel
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default DemoControlPanel;
