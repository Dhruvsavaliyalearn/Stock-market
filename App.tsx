import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter as Router, Routes, Route, Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import { 
  Search, TrendingUp, BarChart3, PieChart, Activity, 
  Globe, Menu, X, ArrowUpRight, ArrowDownRight, 
  Watch, Star, LayoutDashboard, Search as SearchIcon
} from 'lucide-react';
import { generateStockData, getMarketOverview } from './services/geminiService';
import { StockData, WatchlistItem } from './types';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  BarChart, Bar, Cell 
} from 'recharts';

// --- Components ---

// 1. Sidebar / Navigation
const Sidebar = ({ isOpen, setIsOpen }: { isOpen: boolean, setIsOpen: (v: boolean) => void }) => {
  const location = useLocation();
  
  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: Star, label: 'Watchlist', path: '/watchlist' },
    { icon: PieChart, label: 'Portfolio', path: '/portfolio' }, // Placeholder
    { icon: Globe, label: 'Markets', path: '/markets' }, // Placeholder
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* Sidebar Content */}
      <div className={`
        fixed top-0 left-0 h-full w-64 bg-slate-900 border-r border-slate-800 z-50 transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex items-center h-16 px-6 border-b border-slate-800">
          <TrendingUp className="w-8 h-8 text-blue-500 mr-2" />
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
            TradeVision
          </span>
          <button 
            className="ml-auto lg:hidden text-slate-400"
            onClick={() => setIsOpen(false)}
          >
            <X size={24} />
          </button>
        </div>

        <nav className="p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={`
                  flex items-center px-4 py-3 rounded-xl transition-all duration-200
                  ${isActive 
                    ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}
                `}
              >
                <Icon size={20} className="mr-3" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-slate-800">
          <div className="bg-slate-800/50 rounded-xl p-4">
            <p className="text-xs text-slate-400 mb-2">Market Status</p>
            <div className="flex items-center text-emerald-400 text-sm font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
              Market Open
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// 2. Header / Search
const TopBar = ({ onMenuClick }: { onMenuClick: () => void }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/stock/${query.toUpperCase()}`);
      setQuery('');
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 h-16 flex items-center px-4 lg:px-8 justify-between">
      <div className="flex items-center flex-1">
        <button 
          onClick={onMenuClick}
          className="mr-4 lg:hidden text-slate-400 hover:text-white"
        >
          <Menu size={24} />
        </button>
        
        <form onSubmit={handleSearch} className="relative w-full max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <SearchIcon size={18} className="text-slate-500" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 border border-slate-700 rounded-lg leading-5 bg-slate-800 text-slate-300 placeholder-slate-500 focus:outline-none focus:bg-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 sm:text-sm transition-colors"
            placeholder="Search stocks (e.g., AAPL, RELIANCE)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>
      </div>
      
      <div className="flex items-center space-x-4">
        <button className="p-2 text-slate-400 hover:text-white transition-colors">
            <span className="sr-only">Notifications</span>
            <Activity size={20} />
        </button>
        <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-xs font-bold text-white">
          TV
        </div>
      </div>
    </header>
  );
};

// 3. Stock Dashboard
const StockDetail = () => {
  const { symbol } = useParams<{ symbol: string }>();
  const [data, setData] = useState<StockData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>(() => {
    const saved = localStorage.getItem('watchlist');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    const fetchData = async () => {
      if (!symbol) return;
      setLoading(true);
      setError(null);
      try {
        const result = await generateStockData(symbol);
        setData(result);
      } catch (err) {
        setError("Failed to load stock data. Please check the symbol or try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [symbol]);

  const toggleWatchlist = () => {
    if (!data) return;
    const exists = watchlist.find(item => item.symbol === data.symbol);
    let newWatchlist;
    if (exists) {
      newWatchlist = watchlist.filter(item => item.symbol !== data.symbol);
    } else {
      newWatchlist = [...watchlist, {
        symbol: data.symbol,
        name: data.name,
        price: data.price,
        change: data.change,
        changePercent: data.changePercent
      }];
    }
    setWatchlist(newWatchlist);
    localStorage.setItem('watchlist', JSON.stringify(newWatchlist));
  };

  const isWatched = data && watchlist.some(item => item.symbol === data.symbol);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] space-y-4">
        <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
        <p className="text-slate-400 animate-pulse">Analyzing market data with Gemini AI...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] text-center px-4">
        <div className="text-red-500 mb-4 text-5xl">⚠️</div>
        <h2 className="text-2xl font-bold text-white mb-2">Unable to Load Data</h2>
        <p className="text-slate-400 mb-6">{error || "Unknown error occurred"}</p>
        <Link to="/" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
          Return Home
        </Link>
      </div>
    );
  }

  const isPositive = data.change >= 0;

  return (
    <div className="p-4 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold text-white">{data.symbol}</h1>
            <span className="px-2 py-1 bg-slate-700 text-slate-300 text-xs rounded-md font-medium">
              {data.exchange}
            </span>
            <span className={`px-2 py-1 text-xs rounded-md font-medium ${data.isOpen ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
              {data.isOpen ? 'Market Open' : 'Closed'}
            </span>
          </div>
          <h2 className="text-lg text-slate-400">{data.name}</h2>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="text-3xl font-bold text-white">
              {data.currency === 'INR' ? '₹' : '$'}{data.price.toLocaleString()}
            </div>
            <div className={`flex items-center justify-end font-medium ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isPositive ? <ArrowUpRight size={16} className="mr-1"/> : <ArrowDownRight size={16} className="mr-1"/>}
              {data.change > 0 ? '+' : ''}{data.change} ({data.changePercent}%)
            </div>
          </div>
          <button 
            onClick={toggleWatchlist}
            className={`p-3 rounded-xl transition-all ${isWatched ? 'bg-yellow-500/20 text-yellow-400' : 'bg-slate-700 text-slate-400 hover:bg-slate-600'}`}
          >
            <Star size={24} fill={isWatched ? "currentColor" : "none"} />
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Chart & About */}
        <div className="lg:col-span-2 space-y-6">
          {/* Chart */}
          <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-white">Price Performance (30D)</h3>
              <div className="flex gap-2">
                {['1W', '1M', '6M', '1Y'].map(tf => (
                  <button key={tf} className={`px-3 py-1 text-xs rounded-md ${tf === '1M' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-400 hover:text-white'}`}>
                    {tf}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.history}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={isPositive ? "#10b981" : "#f43f5e"} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={isPositive ? "#10b981" : "#f43f5e"} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    hide 
                  />
                  <YAxis 
                    domain={['auto', 'auto']} 
                    orientation="right" 
                    tick={{fill: '#94a3b8', fontSize: 12}}
                    axisLine={false}
                    tickLine={false}
                  />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                    itemStyle={{ color: '#f8fafc' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="price" 
                    stroke={isPositive ? "#10b981" : "#f43f5e"} 
                    fillOpacity={1} 
                    fill="url(#colorPrice)" 
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* About & Fundamentals Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50">
              <h3 className="text-lg font-semibold text-white mb-4">Company Profile</h3>
              <p className="text-sm text-slate-400 mb-4 leading-relaxed line-clamp-4">
                {data.description}
              </p>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">CEO</span>
                  <span className="text-slate-200">{data.ceo}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Sector</span>
                  <span className="text-slate-200">{data.sector}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Headquarters</span>
                  <span className="text-slate-200">{data.headquarters}</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50">
              <h3 className="text-lg font-semibold text-white mb-4">Key Fundamentals</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-900/50 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1">Market Cap</p>
                  <p className="font-semibold text-white">{data.marketCap}</p>
                </div>
                <div className="p-3 bg-slate-900/50 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1">P/E Ratio</p>
                  <p className="font-semibold text-white">{data.peRatio.toFixed(2)}</p>
                </div>
                <div className="p-3 bg-slate-900/50 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1">Div Yield</p>
                  <p className="font-semibold text-white">{data.dividendYield}%</p>
                </div>
                <div className="p-3 bg-slate-900/50 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1">EPS</p>
                  <p className="font-semibold text-white">{data.eps}</p>
                </div>
                <div className="p-3 bg-slate-900/50 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1">Day Range</p>
                  <p className="text-sm font-medium text-white">{data.dayLow} - {data.dayHigh}</p>
                </div>
                <div className="p-3 bg-slate-900/50 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1">Prev Close</p>
                  <p className="font-semibold text-white">{data.prevClose}</p>
                </div>
              </div>
            </div>
          </div>
          
           {/* Competitors */}
          <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50">
            <h3 className="text-lg font-semibold text-white mb-4">Peer Comparison</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-400 uppercase bg-slate-900/50">
                  <tr>
                    <th className="px-4 py-3 rounded-l-lg">Company</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Mkt Cap</th>
                    <th className="px-4 py-3">P/E</th>
                    <th className="px-4 py-3 rounded-r-lg">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {data.competitors.map((comp) => (
                    <tr key={comp.symbol} className="border-b border-slate-800 hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-medium text-white">
                        <Link to={`/stock/${comp.symbol}`} className="hover:text-blue-400 hover:underline">
                          {comp.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-slate-300">{comp.price}</td>
                      <td className="px-4 py-3 text-slate-300">{comp.marketCap}</td>
                      <td className="px-4 py-3 text-slate-300">{comp.peRatio}</td>
                      <td className="px-4 py-3 text-slate-300">{comp.revenue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: AI Analysis & Technicals */}
        <div className="space-y-6">
          
          {/* AI Insight Card */}
          <div className="bg-gradient-to-br from-blue-900/20 to-indigo-900/20 p-6 rounded-2xl border border-blue-500/30 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-4 opacity-10">
               <Activity size={100} />
             </div>
             <div className="flex items-center mb-4">
                <div className="p-2 bg-blue-500 rounded-lg mr-3 shadow-lg shadow-blue-500/20">
                    <Activity size={20} className="text-white" />
                </div>
                <h3 className="text-lg font-bold text-white">AI Analyst Insight</h3>
             </div>
             <p className="text-sm text-slate-300 mb-4 italic leading-relaxed">
               "{data.aiAnalysis.summary}"
             </p>
             
             <div className="space-y-3">
               <div>
                 <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">Strengths</h4>
                 <ul className="space-y-1">
                   {data.aiAnalysis.strengths.map((s, i) => (
                     <li key={i} className="flex items-start text-xs text-slate-300">
                       <span className="mr-2 text-emerald-500">•</span> {s}
                     </li>
                   ))}
                 </ul>
               </div>
               <div>
                 <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-2">Weaknesses / Risks</h4>
                 <ul className="space-y-1">
                   {data.aiAnalysis.weaknesses.map((w, i) => (
                     <li key={i} className="flex items-start text-xs text-slate-300">
                       <span className="mr-2 text-rose-500">•</span> {w}
                     </li>
                   ))}
                 </ul>
               </div>
             </div>
             <div className="mt-4 pt-4 border-t border-blue-500/20">
                <p className="text-[10px] text-slate-500 text-center">
                    AI generated analysis based on available data. Not financial advice.
                </p>
             </div>
          </div>

          {/* Technicals */}
          <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50">
            <h3 className="text-lg font-semibold text-white mb-4">Technical Analysis</h3>
            
            <div className="flex items-center justify-between mb-6 p-4 bg-slate-900/50 rounded-xl">
               <span className="text-slate-400">Trend</span>
               <span className={`font-bold px-3 py-1 rounded-full text-sm 
                 ${data.technicals.trend === 'Bullish' ? 'bg-emerald-500/20 text-emerald-400' : 
                   data.technicals.trend === 'Bearish' ? 'bg-rose-500/20 text-rose-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                 {data.technicals.trend}
               </span>
            </div>

            <div className="space-y-4">
               <div>
                 <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">RSI (14)</span>
                    <span className="text-white font-medium">{data.technicals.rsi}</span>
                 </div>
                 <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                    <div 
                        className={`h-full ${data.technicals.rsi > 70 ? 'bg-rose-500' : data.technicals.rsi < 30 ? 'bg-emerald-500' : 'bg-blue-500'}`} 
                        style={{width: `${data.technicals.rsi}%`}}
                    ></div>
                 </div>
                 <div className="flex justify-between text-[10px] text-slate-600 mt-1">
                    <span>Oversold</span>
                    <span>Neutral</span>
                    <span>Overbought</span>
                 </div>
               </div>

               <div className="grid grid-cols-2 gap-4 pt-2">
                 <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800">
                    <p className="text-xs text-slate-500">Support</p>
                    <p className="text-sm font-medium text-emerald-400">{data.technicals.support}</p>
                 </div>
                 <div className="p-3 bg-slate-900/30 rounded-lg border border-slate-800">
                    <p className="text-xs text-slate-500">Resistance</p>
                    <p className="text-sm font-medium text-rose-400">{data.technicals.resistance}</p>
                 </div>
               </div>
            </div>
          </div>

          {/* News */}
          <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50">
            <h3 className="text-lg font-semibold text-white mb-4">Latest News</h3>
            <div className="space-y-4">
              {data.news.map((item, idx) => (
                <div key={idx} className="border-l-2 border-slate-700 pl-4 py-1 hover:border-blue-500 transition-colors">
                  <p className="text-sm font-medium text-slate-200 line-clamp-2 mb-1">{item.title}</p>
                  <div className="flex items-center text-xs text-slate-500 gap-2">
                    <span>{item.source}</span>
                    <span>•</span>
                    <span>{item.time}</span>
                    <span className={`px-1.5 py-0.5 rounded ml-auto ${
                      item.sentiment === 'Positive' ? 'bg-emerald-500/10 text-emerald-500' : 
                      item.sentiment === 'Negative' ? 'bg-rose-500/10 text-rose-500' : 'bg-slate-500/10 text-slate-400'
                    }`}>
                      {item.sentiment}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 4. Default Dashboard (Home)
const HomeDashboard = () => {
    const [trending, setTrending] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMarket = async () => {
            const data = await getMarketOverview();
            setTrending(data.trending || []);
            setLoading(false);
        };
        fetchMarket();
    }, []);

    const marketIndices = [
        { name: "S&P 500", value: "5,234.12", change: "+1.2%", positive: true },
        { name: "NASDAQ", value: "16,399.50", change: "+1.5%", positive: true },
        { name: "NIFTY 50", value: "22,450.30", change: "-0.4%", positive: false },
        { name: "SENSEX", value: "73,890.10", change: "-0.3%", positive: false },
    ];

    return (
        <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-8">
            <div className="text-center py-10">
                <h1 className="text-4xl lg:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 mb-4">
                    Market Intelligence, Simplified.
                </h1>
                <p className="text-lg text-slate-400 max-w-2xl mx-auto">
                    Real-time estimates, deep fundamental analysis, and AI-powered insights for global markets.
                </p>
            </div>

            {/* Market Tickers */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {marketIndices.map((idx, i) => (
                    <div key={i} className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50 backdrop-blur-sm">
                        <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">{idx.name}</p>
                        <div className="flex items-end justify-between mt-2">
                            <span className="text-xl font-bold text-white">{idx.value}</span>
                            <span className={`text-sm font-medium ${idx.positive ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {idx.change}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Trending Section */}
            <div className="space-y-4">
                <h2 className="text-2xl font-bold text-white flex items-center">
                    <TrendingUp className="mr-2 text-blue-500" /> Trending Stocks
                </h2>
                
                {loading ? (
                    <div className="flex justify-center p-12">
                        <div className="w-8 h-8 border-4 border-slate-600 border-t-blue-500 rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {trending.map((stock, i) => (
                            <Link to={`/stock/${stock.symbol}`} key={i} className="group relative bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50 hover:border-blue-500/50 transition-all hover:-translate-y-1">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold">
                                        {stock.symbol[0]}
                                    </div>
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${stock.change >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                                        {stock.change > 0 ? '+' : ''}{stock.change}%
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-white mb-1 group-hover:text-blue-400 transition-colors">{stock.symbol}</h3>
                                <p className="text-sm text-slate-400 mb-4">{stock.name}</p>
                                <p className="text-xs text-slate-500 leading-relaxed bg-slate-900/50 p-3 rounded-lg">
                                    {stock.reason}
                                </p>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
            
            <div className="bg-gradient-to-r from-blue-900/20 to-emerald-900/20 rounded-2xl p-8 border border-slate-700/50 flex flex-col items-center text-center">
                <h3 className="text-2xl font-bold text-white mb-2">Start Your Analysis</h3>
                <p className="text-slate-400 mb-6 max-w-md">
                    Search for any stock symbol (e.g., TSLA, INFY) to get instant AI-generated fundamentals and technicals.
                </p>
                <div className="flex gap-4 text-sm text-slate-500">
                   <span>Try:</span>
                   <Link to="/stock/NVDA" className="text-blue-400 hover:underline">NVDA</Link>
                   <Link to="/stock/TATASTEEL" className="text-blue-400 hover:underline">TATASTEEL</Link>
                   <Link to="/stock/AMZN" className="text-blue-400 hover:underline">AMZN</Link>
                </div>
            </div>
        </div>
    )
}

// 5. Watchlist Page
const Watchlist = () => {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>(() => {
    const saved = localStorage.getItem('watchlist');
    return saved ? JSON.parse(saved) : [];
  });

  const removeFromWatchlist = (symbol: string) => {
    const newWatchlist = watchlist.filter(item => item.symbol !== symbol);
    setWatchlist(newWatchlist);
    localStorage.setItem('watchlist', JSON.stringify(newWatchlist));
  };

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto min-h-[80vh]">
      <h1 className="text-3xl font-bold text-white mb-8 flex items-center">
        <Star className="mr-3 text-yellow-500 fill-yellow-500" /> Your Watchlist
      </h1>

      {watchlist.length === 0 ? (
        <div className="text-center py-20 bg-slate-800/30 rounded-3xl border border-slate-800 border-dashed">
          <p className="text-slate-400 text-lg mb-4">Your watchlist is empty.</p>
          <Link to="/" className="text-blue-400 hover:underline">Discover stocks to add</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {watchlist.map((item) => (
            <div key={item.symbol} className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50 hover:border-slate-600 transition-all relative group">
              <button 
                onClick={(e) => { e.preventDefault(); removeFromWatchlist(item.symbol); }}
                className="absolute top-4 right-4 text-slate-600 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={18} />
              </button>
              <Link to={`/stock/${item.symbol}`} className="block">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-2xl font-bold text-white">{item.symbol}</h3>
                    <div className={`text-sm font-semibold px-2 py-1 rounded ${item.changePercent >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                        {item.changePercent > 0 ? '+' : ''}{item.changePercent}%
                    </div>
                </div>
                <p className="text-slate-400 text-sm mb-4">{item.name}</p>
                <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-semibold text-white">{item.price.toLocaleString()}</span>
                    <span className={`text-sm ${item.change >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {item.change > 0 ? '+' : ''}{item.change}
                    </span>
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// --- Main Layout & App ---

const Layout = ({ children }: { children?: React.ReactNode }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex">
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      
      <div className="flex-1 flex flex-col lg:ml-64 min-w-0 transition-all duration-300">
        <TopBar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-y-auto">
          {children}
          
          <footer className="p-8 text-center text-slate-600 text-sm border-t border-slate-800 mt-auto">
            <p className="mb-2">TradeVision AI © {new Date().getFullYear()}</p>
            <p className="text-xs max-w-2xl mx-auto">
              Disclaimer: All data presented in this application is simulated by AI for demonstration purposes only. 
              Do not use this for actual financial trading or investment decisions. Market data is not real-time.
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<HomeDashboard />} />
          <Route path="/stock/:symbol" element={<StockDetail />} />
          <Route path="/watchlist" element={<Watchlist />} />
          <Route path="*" element={<HomeDashboard />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;