export const initialCity = () => ({ minute: 480, weather: 'clear' });
export function cityView(c) { const day = Math.floor(c.minute / 1440), hour = Math.floor(c.minute % 1440 / 60), season = ['spring', 'summer', 'autumn', 'winter'][Math.floor(day / 90) % 4]; const night = hour < 6 || hour >= 20; return { ...c, day, hour, season, night, shops: { smith: hour >= 8 && hour < 18, market: hour >= 7 && hour < 19, coffee: hour >= 9 && hour < 23, inn: true }, danger: Math.min(5, 1 + Number(night) * 2 + Number(c.weather === 'fog' || c.weather === 'snow')), event: day % 360 === 35 ? 'spring-festival' : null }; }
export function advanceCity(c, rng = Math.random) { const minute = c.minute + 10; let weather = c.weather; if (Math.floor(minute / 180) !== Math.floor(c.minute / 180)) {
    const season = cityView({ minute, weather }).season;
    const options = ['clear', 'clear', 'rain', 'fog', 'lodos', 'poyraz', season === 'winter' ? 'snow' : 'clear'];
    weather = options[Math.min(options.length - 1, Math.floor(rng() * options.length))];
} return { minute, weather }; }
