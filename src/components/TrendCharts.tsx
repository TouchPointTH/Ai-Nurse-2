import React from 'react';
import { VitalSigns } from '../types';
import { BarChart3, TrendingUp, AlertTriangle, Heart, Activity, Thermometer } from 'lucide-react';

interface TrendChartsProps {
  vitalSignsList: VitalSigns[];
}

export const TrendCharts: React.FC<TrendChartsProps> = ({ vitalSignsList }) => {
  // Sort by recordedAt ascending for graph plotting
  const sorted = [...vitalSignsList].sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime());

  // Extract values
  const labels = sorted.map(v => v.recordedAt.substring(11, 16));
  const maps = sorted.map(v => v.map);
  const hrs = sorted.map(v => v.hr);
  const spo2s = sorted.map(v => v.spo2);
  const temps = sorted.map(v => v.temperature);

  // SVG dimensions
  const height = 140;
  const width = 500;
  const padding = 30;

  // Render Line SVG Helper
  const renderLineGraph = (data: number[], minVal: number, maxVal: number, colorClass: string, thresholdLine?: number) => {
    if (data.length === 0) {
      return (
        <div className="h-32 flex items-center justify-center text-xs text-slate-400 italic">
          ไม่มีข้อมูลสำหรับแสดงกราฟ
        </div>
      );
    }

    const points = data.map((val, i) => {
      const x = padding + (i / Math.max(1, data.length - 1)) * (width - 2 * padding);
      const normalizedVal = Math.min(Math.max(val, minVal), maxVal);
      const y = height - padding - ((normalizedVal - minVal) / (maxVal - minVal)) * (height - 2 * padding);
      return `${x},${y}`;
    }).join(' ');

    let thresholdY = null;
    if (thresholdLine !== undefined) {
      thresholdY = height - padding - ((thresholdLine - minVal) / (maxVal - minVal)) * (height - 2 * padding);
    }

    return (
      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-36">
          {/* Background Grid Lines */}
          <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#e2e8f0" strokeDasharray="3 3" />
          <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="#e2e8f0" strokeDasharray="3 3" />
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#cbd5e1" />

          {/* Threshold Line (e.g. MAP 65) */}
          {thresholdY !== null && (
            <g>
              <line x1={padding} y1={thresholdY} x2={width - padding} y2={thresholdY} stroke="#ef4444" strokeWidth="1.5" strokeDasharray="4 4" />
              <text x={width - padding + 4} y={thresholdY + 3} fill="#ef4444" fontSize="9" fontWeight="bold">
                {thresholdLine}
              </text>
            </g>
          )}

          {/* Polyline Graph */}
          {data.length > 1 && (
            <polyline
              fill="none"
              stroke={colorClass}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={points}
            />
          )}

          {/* Data Points */}
          {data.map((val, i) => {
            const x = padding + (i / Math.max(1, data.length - 1)) * (width - 2 * padding);
            const normalizedVal = Math.min(Math.max(val, minVal), maxVal);
            const y = height - padding - ((normalizedVal - minVal) / (maxVal - minVal)) * (height - 2 * padding);
            return (
              <g key={i}>
                <circle cx={x} cy={y} r="4" fill={colorClass} className="hover:r-6 transition-all" />
                <text x={x} y={y - 8} textAnchor="middle" fill="#334155" fontSize="10" fontWeight="bold font-mono">
                  {val}
                </text>
                <text x={x} y={height - 10} textAnchor="middle" fill="#64748b" fontSize="9">
                  {labels[i]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <TrendingUp className="w-5 h-5 text-[#38BDF8]" />
          <div>
            <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wide">กราฟแสดงแนวโน้มค่าวิตกวิกฤต (24h Clinical Trend Charts)</h3>
            <p className="text-xs text-slate-500">ติดตามการเปลี่ยนแปลงของ MAP, Heart Rate, SpO2 และ Body Temperature</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* MAP Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div className="flex items-center space-x-2">
              <Activity className="w-4 h-4 text-[#38BDF8]" />
              <span className="font-bold text-slate-900 text-xs uppercase tracking-wider">Mean Arterial Pressure (MAP) Trend</span>
            </div>
            <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
              เส้นประสีแดง = MAP 65 mmHg
            </span>
          </div>
          {renderLineGraph(maps, 40, 120, '#0284c7', 65)}
        </div>

        {/* Heart Rate Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div className="flex items-center space-x-2">
              <Heart className="w-4 h-4 text-rose-600" />
              <span className="font-bold text-slate-900 text-xs uppercase tracking-wider">Heart Rate (bpm) Trend</span>
            </div>
            <span className="text-[10px] font-medium text-slate-500">เกณฑ์ปกติ 60 - 100 bpm</span>
          </div>
          {renderLineGraph(hrs, 40, 160, '#e11d48')}
        </div>

        {/* SpO2 Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div className="flex items-center space-x-2">
              <Activity className="w-4 h-4 text-emerald-600" />
              <span className="font-bold text-slate-900 text-xs uppercase tracking-wider">Oxygen Saturation (SpO2 %) Trend</span>
            </div>
            <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
              เส้นประสีแดง = SpO2 92%
            </span>
          </div>
          {renderLineGraph(spo2s, 85, 100, '#059669', 92)}
        </div>

        {/* Body Temp Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div className="flex items-center space-x-2">
              <Thermometer className="w-4 h-4 text-amber-600" />
              <span className="font-bold text-slate-900 text-xs uppercase tracking-wider">Body Temperature (°C) Trend</span>
            </div>
            <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
              เส้นประสีแดง = 38.5 °C (High Fever)
            </span>
          </div>
          {renderLineGraph(temps, 35, 41, '#d97706', 38.5)}
        </div>

      </div>

    </div>
  );
};
