import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, TrendingUp, CloudSun, Wind, Droplets, Mic, FileText, ArrowRight } from 'lucide-react';
import { useWeather } from '../hooks/useWeather';
import { motion } from 'framer-motion';

const Dashboard = () => {
    const { weather, loading } = useWeather('臺北市');

    const features = [
        {
            path: '/assistant',
            icon: Sprout,
            title: 'AI 智慧助理',
            desc: '提供即時病蟲害診斷與種植建議，您的專屬農業顧問。',
            color: 'from-green-400 to-emerald-600',
            bg: 'bg-green-500/10',
            iconColor: 'text-green-400'
        },
        {
            path: '/smart-records',
            icon: Mic,
            title: '智慧田間紀錄',
            desc: '支援語音輸入，AI 自動辨識並整理您的田間作業紀錄。',
            color: 'from-blue-400 to-indigo-600',
            bg: 'bg-blue-500/10',
            iconColor: 'text-blue-400'
        },
        {
            path: '/reports',
            icon: FileText,
            title: '自動化報告',
            desc: '一鍵生成專業的種植週報與風險評估，輕鬆掌握農務狀況。',
            color: 'from-purple-400 to-pink-600',
            bg: 'bg-purple-500/10',
            iconColor: 'text-purple-400'
        },
        {
            path: '/records',
            icon: TrendingUp,
            title: '產銷數據分析',
            desc: '視覺化圖表呈現成本與收益，協助您做出最佳決策。',
            color: 'from-orange-400 to-red-600',
            bg: 'bg-orange-500/10',
            iconColor: 'text-orange-400'
        }
    ];

    return (
        <div className="space-y-8 pb-24">
            <header className="pt-4">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-starlight mb-2"
                >
                    早安，農友
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-starlight/80 text-lg"
                >
                    今天也是耕耘的好日子
                </motion.p>
            </header>

            {/* Weather Widget */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 relative overflow-hidden group"
            >
                <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-30 transition-opacity duration-500">
                    <CloudSun size={120} />
                </div>

                <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                    <span className="w-2 h-8 bg-neonPurple rounded-full" />
                    即時氣象 (臺北市)
                </h2>

                {loading ? (
                    <div className="animate-pulse flex space-x-4">
                        <div className="flex-1 space-y-4 py-1">
                            <div className="h-4 bg-white/20 rounded w-3/4"></div>
                            <div className="space-y-2">
                                <div className="h-4 bg-white/20 rounded"></div>
                                <div className="h-4 bg-white/20 rounded w-5/6"></div>
                            </div>
                        </div>
                    </div>
                ) : weather ? (
                    <div className="grid grid-cols-2 gap-4 relative z-10">
                        <div className="col-span-2 mb-2">
                            <div className="text-5xl font-bold mb-1">{weather.temp}°C</div>
                            <div className="text-lg text-gray-300">{weather.weather}</div>
                        </div>

                        <div className="bg-black/20 rounded-2xl p-3 flex flex-col items-center justify-center gap-1">
                            <Droplets size={20} className="text-blue-400" />
                            <span className="text-sm text-gray-300">濕度</span>
                            <span className="font-semibold">{weather.humidity}%</span>
                        </div>

                        <div className="bg-black/20 rounded-2xl p-3 flex flex-col items-center justify-center gap-1">
                            <Wind size={20} className="text-green-400" />
                            <span className="text-sm text-gray-300">風速</span>
                            <span className="font-semibold">{weather.windSpeed} m/s</span>
                        </div>
                    </div>
                ) : (
                    <div className="text-red-300">無法載入氣象資料</div>
                )}
            </motion.div>

            {/* Feature Highlights */}
            <div>
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                    <span className="text-starlight">✨</span> 功能快選
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {features.map((feature, index) => (
                        <Link key={index} to={feature.path}>
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 + index * 0.1 }}
                                whileHover={{ scale: 1.03, y: -5 }}
                                whileTap={{ scale: 0.98 }}
                                className="h-full bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 relative overflow-hidden group hover:bg-white/10 transition-colors shadow-lg hover:shadow-2xl hover:shadow-starlight/10"
                            >
                                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${feature.color} opacity-10 blur-2xl rounded-full -mr-10 -mt-10 transition-opacity group-hover:opacity-20`} />

                                <div className="relative z-10 flex flex-col h-full">
                                    <div className={`w-16 h-16 ${feature.bg} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                                        <feature.icon size={32} className={feature.iconColor} />
                                    </div>

                                    <h3 className="text-xl font-bold text-white mb-2 flex items-center justify-between">
                                        {feature.title}
                                        <ArrowRight size={20} className="text-gray-500 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                                    </h3>

                                    <p className="text-gray-400 text-sm leading-relaxed">
                                        {feature.desc}
                                    </p>
                                </div>
                            </motion.div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
