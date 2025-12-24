import React, { useState } from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Plus, Trash2, TrendingUp, DollarSign, BarChart2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const INITIAL_DATA = [
    { id: 1, product: '高麗菜', yield: 1000, sales: 950, revenue: 28500, cost: 12000, profit: 16500 },
    { id: 2, product: '番茄', yield: 500, sales: 480, revenue: 38400, cost: 15000, profit: 23400 },
    { id: 3, product: '小黃瓜', yield: 800, sales: 750, revenue: 22500, cost: 8000, profit: 14500 },
];

const Records = () => {
    // Initialize from localStorage or fallback to INITIAL_DATA
    const [records, setRecords] = useState(() => {
        const saved = localStorage.getItem('agri_insight_records');
        return saved ? JSON.parse(saved) : INITIAL_DATA;
    });

    // Save to localStorage whenever records change
    React.useEffect(() => {
        localStorage.setItem('agri_insight_records', JSON.stringify(records));
    }, [records]);

    const [selectedCrops, setSelectedCrops] = useState(records.map(d => d.product)); // Default select all from current records
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        product: '',
        yield: '',
        sales: '',
        revenue: '',
        cost: ''
    });

    const filteredRecords = records.filter(r => selectedCrops.includes(r.product));

    const handleSubmit = (e) => {
        e.preventDefault();
        const revenue = Number(formData.revenue);
        const cost = Number(formData.cost);
        const profit = revenue - cost;

        const newRecord = {
            id: Date.now(),
            product: formData.product,
            yield: Number(formData.yield),
            sales: Number(formData.sales),
            revenue,
            cost,
            profit
        };

        setRecords([...records, newRecord]);
        // Auto-select the new crop so it shows up in charts
        if (!selectedCrops.includes(newRecord.product)) {
            setSelectedCrops([...selectedCrops, newRecord.product]);
        }
        setFormData({ product: '', yield: '', sales: '', revenue: '', cost: '' });
        setShowForm(false);
    };

    const handleDelete = (id) => {
        setRecords(records.filter(r => r.id !== id));
    };

    return (
        <div className="pb-24 space-y-6">
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">產銷記錄</h1>
                    <p className="text-gray-400">追蹤您的收益與成本</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-starlight text-deepPurple p-3 rounded-full hover:scale-110 transition-transform shadow-lg shadow-starlight/20"
                >
                    <Plus size={24} />
                </button>
            </header>

            {/* Filter Section */}
            <div className="flex flex-wrap gap-2 mb-4">
                <div className="text-sm text-gray-400 w-full mb-1">篩選作物 (多選):</div>
                {Array.from(new Set(records.map(r => r.product))).map(crop => {
                    const isSelected = selectedCrops.includes(crop);
                    return (
                        <button
                            key={crop}
                            onClick={() => {
                                if (isSelected) {
                                    setSelectedCrops(selectedCrops.filter(c => c !== crop));
                                } else {
                                    setSelectedCrops([...selectedCrops, crop]);
                                }
                            }}
                            className={`px-3 py-1 rounded-full text-xs font-medium transition-all border ${isSelected
                                ? 'bg-starlight text-deepPurple border-starlight'
                                : 'bg-transparent text-gray-400 border-gray-600 hover:border-gray-400'
                                }`}
                        >
                            {crop}
                        </button>
                    );
                })}
                {records.length > 0 && (
                    <button
                        onClick={() => setSelectedCrops(selectedCrops.length === new Set(records.map(r => r.product)).size ? [] : Array.from(new Set(records.map(r => r.product))))}
                        className="px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-white border border-white/20 hover:bg-white/20"
                    >
                        {selectedCrops.length === new Set(records.map(r => r.product)).size ? '清除全選' : '全選'}
                    </button>
                )}
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Area Chart */}
                <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 h-[300px]">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <TrendingUp size={20} className="text-starlight" />
                        獲利趨勢 (曲線圖)
                    </h3>
                    <ResponsiveContainer width="100%" height="85%">
                        <AreaChart data={filteredRecords}>
                            <defs>
                                <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis dataKey="product" stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
                            <YAxis stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1a103c', borderColor: '#4c1d95', borderRadius: '12px' }}
                                itemStyle={{ color: '#e5e7eb' }}
                            />
                            <Area type="monotone" dataKey="profit" stroke="#a78bfa" fillOpacity={1} fill="url(#colorProfit)" name="利潤" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Bar Chart */}
                <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 h-[300px]">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <BarChart2 size={20} className="text-neonPurple" />
                        獲利比較 (長條圖)
                    </h3>
                    <ResponsiveContainer width="100%" height="85%">
                        <BarChart data={filteredRecords}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis dataKey="product" stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
                            <YAxis stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
                            <Tooltip
                                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                contentStyle={{ backgroundColor: '#1a103c', borderColor: '#4c1d95', borderRadius: '12px' }}
                                itemStyle={{ color: '#e5e7eb' }}
                            />
                            <Bar dataKey="profit" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="利潤" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* AI Insight Block */}
            <div className="bg-gradient-to-r from-indigo-900/40 to-purple-900/40 border border-starlight/20 rounded-3xl p-5 flex items-start gap-4">
                <div className="bg-starlight/20 p-2 rounded-full mt-1">
                    <TrendingUp className="text-starlight" size={20} />
                </div>
                <div>
                    <h4 className="font-bold text-starlight mb-1">AI 營收分析</h4>
                    <p className="text-sm text-gray-300">
                        {filteredRecords.length > 0
                            ? `目前顯示 ${filteredRecords.length} 筆記錄。平均利潤率約為 ${Math.round((filteredRecords.reduce((acc, cur) => acc + cur.profit, 0) / (filteredRecords.reduce((acc, cur) => acc + cur.revenue, 0) || 1)) * 100)}%。${filteredRecords.some(r => r.profit < 0) ? '注意：部分顯示作物出現虧損。' : '顯示之作物營運狀況良好。'}`
                            : '請選擇至少一種作物以進行分析。'
                        }
                    </p>
                </div>
            </div>

            {/* Add Form */}
            <AnimatePresence>
                {showForm && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <form onSubmit={handleSubmit} className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-4 mb-6">
                            <h3 className="text-lg font-semibold mb-4">新增記錄</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs text-gray-400">農產品名稱</label>
                                    <select
                                        required
                                        value={formData.product === 'custom' ? 'custom' : (['高麗菜', '番茄', '小黃瓜', '水稻', '玉米', '青蔥'].includes(formData.product) ? formData.product : 'custom')}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (val === 'custom') {
                                                setFormData({ ...formData, product: '' });
                                            } else {
                                                setFormData({ ...formData, product: val });
                                            }
                                        }}
                                        className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-starlight appearance-none"
                                    >
                                        <option value="" disabled className="bg-deepPurple">請選擇作物</option>
                                        {['高麗菜', '番茄', '小黃瓜', '水稻', '玉米', '青蔥'].map(crop => (
                                            <option key={crop} value={crop} className="bg-deepPurple">{crop}</option>
                                        ))}
                                        <option value="custom" className="bg-deepPurple">自行輸入...</option>
                                    </select>

                                    {(!['高麗菜', '番茄', '小黃瓜', '水稻', '玉米', '青蔥'].includes(formData.product) || formData.product === '') && (
                                        <motion.input
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            type="text"
                                            placeholder="請輸入作物名稱"
                                            required
                                            value={formData.product}
                                            onChange={e => setFormData({ ...formData, product: e.target.value })}
                                            className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-starlight mt-2"
                                        />
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs text-gray-400">產量 (kg)</label>
                                    <input
                                        type="number"
                                        required
                                        value={formData.yield}
                                        onChange={e => setFormData({ ...formData, yield: e.target.value })}
                                        className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-starlight"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs text-gray-400">總銷售金額 ($)</label>
                                    <input
                                        type="number"
                                        required
                                        value={formData.revenue}
                                        onChange={e => setFormData({ ...formData, revenue: e.target.value })}
                                        className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-starlight"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs text-gray-400">成本 ($)</label>
                                    <input
                                        type="number"
                                        required
                                        value={formData.cost}
                                        onChange={e => setFormData({ ...formData, cost: e.target.value })}
                                        className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-starlight"
                                    />
                                </div>
                                <div className="space-y-2 col-span-2">
                                    <label className="text-xs text-gray-400">銷量 (kg)</label>
                                    <input
                                        type="number"
                                        required
                                        value={formData.sales}
                                        onChange={e => setFormData({ ...formData, sales: e.target.value })}
                                        className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-starlight"
                                    />
                                </div>
                            </div>
                            <button type="submit" className="w-full bg-starlight text-deepPurple font-bold py-3 rounded-xl hover:bg-white transition-colors">
                                新增
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* List */}
            <div className="space-y-4">
                {records.map((record) => (
                    <div key={record.id} className="bg-white/5 border border-white/10 rounded-2xl p-4 flex justify-between items-center">
                        <div>
                            <h4 className="font-bold text-lg">{record.product}</h4>
                            <div className="text-sm text-gray-400 flex gap-4">
                                <span>產量: {record.yield}kg</span>
                                <span>銷量: {record.sales}kg</span>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-starlight font-bold text-xl flex items-center justify-end gap-1">
                                <DollarSign size={16} />
                                {record.profit.toLocaleString()}
                            </div>
                            <div className="text-xs text-gray-500">淨利</div>
                        </div>
                        <button
                            onClick={() => handleDelete(record.id)}
                            className="ml-4 text-gray-500 hover:text-red-400 transition-colors"
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Records;
