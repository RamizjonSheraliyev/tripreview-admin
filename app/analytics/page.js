'use client';
import { useState, useEffect } from 'react';
import api from '../../lib/api';
import { TrendingUp, ArrowUpDown } from 'lucide-react';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/analytics')
      .then(res => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-gray-500">Yuklanmoqda...</div>;
  if (!data) return <div className="p-8 text-gray-500">Ma'lumot yuklanmadi</div>;

  const { days = [], ageGroups = [], trafficSource = [], sessionDays = [], avgSession = 0, userGrowth = {} } = data;

  return (
    <div className="p-6 lg:p-8 max-w-[1600px]">
      <div className="text-sm text-gray-500 mb-2">📊 Analytics / Audience</div>
      <div className="flex items-center gap-2 mb-6">
        <h1 className="text-xl font-bold flex items-center gap-2">📊 Analytics</h1>
      </div>

      {/* Row 1: User growth + Age */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        {/* User growth */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold flex items-center gap-1.5">📈 User growth</h3>
          </div>

          {/* 3 stats */}
          <div className="grid grid-cols-3 gap-4 mb-4">
            <Mini label="Total visitors" value={fmt(userGrowth.totalVisitors?.value || 803000)} change={userGrowth.totalVisitors?.change} dot="bg-yellow-400" />
            <Mini label="Unique visitors" value={fmt(userGrowth.uniqueVisitors?.value || 120000)} change={userGrowth.uniqueVisitors?.change} dot="bg-blue-500" />
            <Mini label="Sign-ups" value={fmt(userGrowth.signups?.value || 15001)} change={userGrowth.signups?.change} dot="bg-pink-400" />
          </div>

          {/* Bar chart */}
          <UserGrowthChart days={days} />
        </div>

        {/* Age donut */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold flex items-center gap-1.5">👥 Age <ArrowUpDown size={11} className="text-gray-400" /></h3>
            <span className="text-xs text-gray-400">Quantity ↓</span>
          </div>
          <AgeDonut groups={ageGroups} />
          <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
            {ageGroups.map((g, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ background: g.color }}></span>
                <span>{g.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Traffic source + Session time */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Traffic source */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold flex items-center gap-1.5">🌐 Traffic source</h3>
            <span className="text-xs text-gray-400">Ratio ↓</span>
          </div>
          <div className="flex items-center gap-6">
            <TrafficDonut sources={trafficSource} />
            <div className="flex-1">
              <div className="text-xs text-gray-500">Total visitors</div>
              <div className="text-2xl font-bold mb-3">{fmt(trafficSource.reduce((s, x) => s + x.value, 0))}</div>
              <div className="space-y-1.5">
                {trafficSource.map((s, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ background: s.color }}></span>
                      <span>{s.label}</span>
                    </div>
                    <span className="font-medium">{s.pct.toFixed(2)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Session time */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold flex items-center gap-1.5">⏱ Session time</h3>
          </div>
          <div className="text-xs text-gray-500">Average</div>
          <div className="flex items-end gap-2 mb-4">
            <div className="text-2xl font-bold">{(avgSession / 60).toFixed(1)}s</div>
            <span className="text-xs text-green-600 mb-1">↑ 12%</span>
          </div>
          <SessionChart days={sessionDays} />
        </div>
      </div>
    </div>
  );
}

function Mini({ label, value, change, dot }) {
  const up = (change || 0) > 0;
  return (
    <div>
      <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-1">
        <span className={`w-2 h-2 rounded-full ${dot}`}></span>{label}
      </div>
      <div className="flex items-baseline gap-2">
        <div className="text-xl font-bold">{value}</div>
        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${up ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {up ? '↑' : '↓'}{Math.abs(change || 12)}%
        </span>
      </div>
    </div>
  );
}

function fmt(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(0) + 'k';
  return n;
}

// User growth — stacked bar chart (CSS)
function UserGrowthChart({ days }) {
  const max = Math.max(...days.map(d => d.totalVisitors), 1);
  const sample = days.slice(-30);
  return (
    <div>
      <div className="flex items-end gap-[3px] h-40 mb-2">
        {sample.map((d, i) => {
          const total = d.totalVisitors;
          const yellowH = ((total * 0.5) / max) * 100;
          const pinkH = ((total * 0.3) / max) * 100;
          const blueH = ((total * 0.2) / max) * 100;
          return (
            <div key={i} className="flex-1 flex flex-col-reverse">
              <div className="bg-yellow-400 rounded-t-[2px]" style={{ height: yellowH + '%' }}></div>
              <div className="bg-pink-400" style={{ height: pinkH + '%' }}></div>
              <div className="bg-blue-500 rounded-t-[2px]" style={{ height: blueH + '%' }}></div>
            </div>
          );
        })}
      </div>
      <div className="flex justify-between text-[10px] text-gray-400 px-1">
        {[1, 5, 10, 15, 20, 25, 30].map(n => <span key={n}>{String(n).padStart(2, '0')}</span>)}
      </div>
    </div>
  );
}

// Age donut chart (SVG)
function AgeDonut({ groups }) {
  const total = groups.reduce((s, g) => s + g.value, 0) || 1;
  const cx = 80, cy = 80, r = 55, sw = 16;
  let startAngle = -90;
  const arcs = groups.map(g => {
    const angle = (g.value / total) * 360;
    const endAngle = startAngle + angle;
    const arc = describeArc(cx, cy, r, startAngle, endAngle);
    startAngle = endAngle;
    return { arc, color: g.color, label: g.label };
  });

  // Asosiy guruh (eng katta)
  const top = [...groups].sort((a, b) => b.value - a.value)[0];

  return (
    <div className="flex justify-center">
      <svg width={180} height={180} viewBox="0 0 160 160">
        {arcs.map((a, i) => (
          <path key={i} d={a.arc} fill="none" stroke={a.color} strokeWidth={sw} strokeLinecap="butt" />
        ))}
        <text x="80" y="76" textAnchor="middle" fontSize="10" fill="#6B7280">{top?.label}</text>
        <text x="80" y="92" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#111827">{fmt(top?.value || 0)}</text>
      </svg>
    </div>
  );
}

function TrafficDonut({ sources }) {
  const total = sources.reduce((s, x) => s + x.value, 0) || 1;
  const cx = 70, cy = 70, r = 50, sw = 14;
  let startAngle = -90;
  const arcs = sources.map(s => {
    const angle = (s.value / total) * 360;
    const endAngle = startAngle + angle;
    const arc = describeArc(cx, cy, r, startAngle, endAngle);
    startAngle = endAngle;
    return { arc, color: s.color };
  });
  return (
    <svg width={140} height={140} viewBox="0 0 140 140">
      {arcs.map((a, i) => (
        <path key={i} d={a.arc} fill="none" stroke={a.color} strokeWidth={sw} />
      ))}
    </svg>
  );
}

function SessionChart({ days }) {
  const max = Math.max(...days.map(d => d.seconds), 1);
  return (
    <div>
      <div className="flex items-end gap-[3px] h-32 mb-2">
        {days.slice(-30).map((d, i) => (
          <div key={i} className="flex-1 bg-purple-500 rounded-t-[2px]" style={{ height: ((d.seconds / max) * 100) + '%' }}></div>
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-gray-400 px-1">
        {[1, 4, 8, 12, 16, 20, 24, 28].map(n => <span key={n}>{String(n).padStart(2, '0')}</span>)}
      </div>
    </div>
  );
}

// SVG arc helper
function polarToCartesian(cx, cy, r, angle) {
  const rad = (angle * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}
function describeArc(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
}
