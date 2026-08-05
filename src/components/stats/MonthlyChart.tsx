import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { daysInMonth, currentMonthKey, dateKeyToDate } from '@/utils/date';
import { useAppStore } from '@/store/useAppStore';

export default function MonthlyChart() {
  const sessions = useAppStore((s) => s.sessions);
  const days = daysInMonth(currentMonthKey());

  const data = days.map((day) => {
    const session = sessions[day];
    const value = session?.status === 'completed' ? 100 : session?.status === 'partial' ? 50 : 0;
    return {
      day: dateKeyToDate(day).getDate(),
      cumplimiento: value
    };
  });

  return (
    <div className="w-full h-56">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="fillMonthly" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#F15A2F" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#F15A2F" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} className="opacity-10" />
          <XAxis dataKey="day" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} interval={2} />
          <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={30} domain={[0, 100]} />
          <Tooltip
            formatter={(value: number) => [`${value}%`, 'Cumplimiento']}
            labelFormatter={(label) => `Día ${label}`}
            contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.12)' }}
          />
          <Area type="monotone" dataKey="cumplimiento" stroke="#F15A2F" strokeWidth={2.5} fill="url(#fillMonthly)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
