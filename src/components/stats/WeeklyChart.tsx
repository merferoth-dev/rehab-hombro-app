import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { lastNDays, formatWeekdayShort } from '@/utils/date';
import { useAppStore } from '@/store/useAppStore';

export default function WeeklyChart() {
  const sessions = useAppStore((s) => s.sessions);
  const days = lastNDays(7);

  const data = days.map((day) => {
    const session = sessions[day];
    return {
      day: formatWeekdayShort(day),
      minutos: session ? Math.round(session.totalSecondsSpent / 60) : 0
    };
  });

  return (
    <div className="w-full h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} className="opacity-10" />
          <XAxis dataKey="day" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={30} />
          <Tooltip
            formatter={(value: number) => [`${value} min`, 'Tiempo']}
            contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.12)' }}
          />
          <Bar dataKey="minutos" fill="#0F766E" radius={[8, 8, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
