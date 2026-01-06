
import React, { useMemo } from 'react';
import { CalendarEvent, Category } from '../types';

interface AnalyticsProps {
  events: CalendarEvent[];
}

const categoryColors: Record<Category, string> = {
  [Category.Work]: '#3b82f6', // blue-500
  [Category.Personal]: '#22c55e', // green-500
  [Category.Meeting]: '#a855f7', // purple-500
  [Category.Task]: '#eab308', // yellow-500
  [Category.Reminder]: '#ec4899', // pink-500
  [Category.Health]: '#ef4444', // red-500
};

const DonutChart: React.FC<{ data: { category: Category; percentage: number }[] }> = ({ data }) => {
    const radius = 50;
    const circumference = 2 * Math.PI * radius;
    let accumulatedPercentage = 0;

    return (
        <svg viewBox="0 0 120 120" className="w-28 h-28 transform -rotate-90">
            {data.map(({ category, percentage }) => {
                const strokeDashoffset = circumference - (accumulatedPercentage / 100) * circumference;
                const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`;
                accumulatedPercentage += percentage;

                return (
                    <circle
                        key={category}
                        cx="60"
                        cy="60"
                        r={radius}
                        fill="transparent"
                        stroke={categoryColors[category]}
                        strokeWidth="20"
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                    />
                );
            })}
        </svg>
    );
};

const Analytics: React.FC<AnalyticsProps> = ({ events }) => {
  const analyticsData = useMemo(() => {
    const data: Record<string, number> = {};
    let totalDuration = 0;

    events.forEach(event => {
      const duration = event.end.getTime() - event.start.getTime();
      if (!data[event.category]) {
        data[event.category] = 0;
      }
      data[event.category] += duration;
      totalDuration += duration;
    });

    if (totalDuration === 0) return [];
    
    return Object.entries(data)
      .map(([category, duration]) => ({
        category: category as Category,
        percentage: Math.round((duration / totalDuration) * 100),
      }))
      .sort((a, b) => b.percentage - a.percentage);

  }, [events]);

  return (
    <div>
      <h3 className="text-base font-semibold text-slate-200 mb-4">Time Allocation</h3>
       {analyticsData.length > 0 ? (
           <div className="flex items-center gap-6">
               <div className="flex-shrink-0">
                   <DonutChart data={analyticsData} />
               </div>
               <div className="space-y-2 text-sm">
                   {analyticsData.map(item => (
                       <div key={item.category} className="flex items-center gap-2">
                           <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: categoryColors[item.category] }}></div>
                           <div className="flex justify-between w-full">
                            <span className="text-slate-400">{item.category}</span>
                            <span className="font-medium text-slate-200">{item.percentage}%</span>
                           </div>
                       </div>
                   ))}
               </div>
           </div>
       ) : (
            <p className="text-center text-slate-500 pt-8 text-sm">No data for analytics.</p>
        )}
    </div>
  );
};

export default Analytics;
