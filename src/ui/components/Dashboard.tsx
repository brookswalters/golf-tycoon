import { useGameStore, useActiveCourse, useIsInSeason } from '../../game/state';
import { getDaysUntilSeasonEnd, generateWeather } from '../../game/economy';
import { StatBar } from './StatBar';

const WEATHER_EMOJI: Record<string, string> = {
  sunny: '☀️',
  cloudy: '⛅',
  rainy: '🌧️',
  stormy: '⛈️',
  cold: '🥶',
};

const WEATHER_LABEL: Record<string, string> = {
  sunny: 'Sunny',
  cloudy: 'Cloudy',
  rainy: 'Rainy',
  stormy: 'Stormy',
  cold: 'Cold',
};

function formatCash(n: number) {
  return n < 0 ? `-$${Math.abs(n).toLocaleString()}` : `$${n.toLocaleString()}`;
}

export function Dashboard() {
  const course = useActiveCourse();
  const date = useGameStore(s => s.date);
  const cash = useGameStore(s => s.cash);
  const day = useGameStore(s => s.day);
  const history = useGameStore(s => s.history);
  const inSeason = useIsInSeason();

  const dateLabel = date.toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
  });
  const dayLabel = `Day ${day}`;

  const todayWeather = history.length > 0 ? history[history.length - 1].weather : 'cloudy';
  const tomorrowDate = new Date(date);
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const forecastWeather = generateWeather(tomorrowDate);

  const daysLeft = inSeason ? getDaysUntilSeasonEnd(date) : null;
  const lastNet = history.length > 0 ? history[history.length - 1].net : null;

  return (
    <div className="bg-[#f5efe0] border border-[#c9a961]/50 rounded-xl p-5 shadow-md space-y-5">
      {/* Header */}
      <div>
        <h2 className="font-serif text-[#1a4d2e] font-bold text-xl">{course.name}</h2>
        <p className="text-[#5c4033] text-sm">{course.region}</p>
      </div>

      {/* Date + Season */}
      <div className="flex justify-between items-start">
        <div>
          <p className="text-[#3d2b1f] font-semibold">{dateLabel}</p>
          <p className="text-[#5c4033] text-sm">{dayLabel}</p>
        </div>
        <div className="text-right">
          {inSeason ? (
            <span className="inline-block bg-[#2d6e4e] text-white text-xs font-semibold px-2 py-1 rounded-full">
              In Season · {daysLeft}d left
            </span>
          ) : (
            <span className="inline-block bg-[#5c4033] text-[#f5efe0] text-xs font-semibold px-2 py-1 rounded-full">
              Off Season
            </span>
          )}
        </div>
      </div>

      {/* Cash */}
      <div className="bg-[#1a4d2e] rounded-lg px-5 py-4 flex justify-between items-center">
        <div>
          <p className="text-[#c9a961] text-xs font-semibold uppercase tracking-widest">Cash on Hand</p>
          <p className={`text-3xl font-bold font-mono ${cash >= 0 ? 'text-white' : 'text-red-400'}`}>
            {formatCash(cash)}
          </p>
        </div>
        {lastNet !== null && (
          <div className="text-right">
            <p className="text-[#c9a961] text-xs font-semibold uppercase tracking-widest">Yesterday</p>
            <p className={`text-lg font-bold font-mono ${lastNet >= 0 ? 'text-green-300' : 'text-red-400'}`}>
              {lastNet >= 0 ? '+' : ''}{formatCash(lastNet)}
            </p>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="space-y-3">
        <StatBar label="Course Condition" value={course.condition} />
        <StatBar label="Reputation" value={course.reputation} />
      </div>

      {/* Weather */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#ede3cc] rounded-lg p-3 text-center">
          <p className="text-xs text-[#5c4033] font-semibold uppercase tracking-wide mb-1">Today</p>
          <p className="text-2xl">{WEATHER_EMOJI[todayWeather] ?? '⛅'}</p>
          <p className="text-xs text-[#3d2b1f] font-medium mt-1">{WEATHER_LABEL[todayWeather]}</p>
        </div>
        <div className="bg-[#ede3cc] rounded-lg p-3 text-center opacity-75">
          <p className="text-xs text-[#5c4033] font-semibold uppercase tracking-wide mb-1">Tomorrow</p>
          <p className="text-2xl">{WEATHER_EMOJI[forecastWeather] ?? '⛅'}</p>
          <p className="text-xs text-[#3d2b1f] font-medium mt-1">{WEATHER_LABEL[forecastWeather]} (forecast)</p>
        </div>
      </div>
    </div>
  );
}
