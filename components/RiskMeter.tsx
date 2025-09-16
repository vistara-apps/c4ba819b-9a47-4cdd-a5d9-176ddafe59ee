import { getRiskColor, getRiskLabel } from '../lib/utils';

interface RiskMeterProps {
  riskScore: number;
  size?: 'sm' | 'md' | 'lg';
}

export function RiskMeter({ riskScore, size = 'md' }: RiskMeterProps) {
  const sizeClasses = {
    sm: 'w-12 h-12 text-xs',
    md: 'w-16 h-16 text-sm',
    lg: 'w-20 h-20 text-base',
  };

  const circumference = 2 * Math.PI * 16; // radius = 16
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (riskScore / 100) * circumference;

  return (
    <div className={`relative ${sizeClasses[size]}`}>
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
        {/* Background circle */}
        <circle
          cx="18"
          cy="18"
          r="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-gray-200"
        />
        {/* Progress circle */}
        <circle
          cx="18"
          cy="18"
          r="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className={getRiskColor(riskScore)}
          style={{
            transition: 'stroke-dashoffset 0.5s ease-in-out',
          }}
        />
      </svg>
      
      {/* Score text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`font-bold ${getRiskColor(riskScore)}`}>
          {riskScore}
        </span>
      </div>
      
      {/* Risk label */}
      {size !== 'sm' && (
        <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2">
          <span className={`text-xs font-medium ${getRiskColor(riskScore)}`}>
            {getRiskLabel(riskScore)}
          </span>
        </div>
      )}
    </div>
  );
}
