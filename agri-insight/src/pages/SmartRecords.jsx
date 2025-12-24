import React, { useState, useEffect } from 'react';
import { Mic, Send, Calendar, Droplets, Sprout, Check, Trash2, Edit3 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SmartRecords = () => {
    const [input, setInput] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    // Initialize from localStorage
    const [records, setRecords] = useState(() => {
        const saved = localStorage.getItem('agri_insight_smart_records');
        return saved ? JSON.parse(saved) : [
            { id: 1, date: '2023/11/20', action: '澆水', quantity: '10 公升', crop: '番茄', note: '早晨澆水' },
            { id: 2, date: '2023/11/21', action: '施肥', quantity: '2 公克', crop: '高麗菜', note: '使用有機肥 ABC' },
        ];
    });

    // Save to localStorage
    useEffect(() => {
        localStorage.setItem('agri_insight_smart_records', JSON.stringify(records));
    }, [records]);

    const processInput = async () => {
        if (!input.trim()) return;
        setIsProcessing(true);

        // Simulate AI Parsing
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Enhanced Mock Parser Logic
        let actions = [];
        let quantities = [];
        let detectedCrop = '一般';

        // Detect Crop
        const crops = ['番茄', '高麗菜', '玉米', '水稻', '小黃瓜', '青蔥', '香蕉', '草莓', '茄子'];
        for (const crop of crops) {
            if (input.includes(crop)) {
                detectedCrop = crop;
                break;
            }
        }

        // Detect Actions & Quantities
        if (input.includes('澆水') || input.includes('水')) {
            actions.push('澆水');
            const match = input.match(/(\d+)\s*(公升|L|l|ml)/i);
            if (match) quantities.push(`水: ${match[0]}`);
        }

        if (input.includes('施肥') || input.includes('肥')) {
            actions.push('施肥');
            const match = input.match(/(\d+)\s*(公克|g|kg|克)/i);
            if (match) quantities.push(`肥: ${match[0]}`);
        }

        if (input.includes('除草')) {
            actions.push('除草');
        }

        if (input.includes('採收')) {
            actions.push('採收');
            const match = input.match(/(\d+)\s*(公斤|kg|台斤)/i);
            if (match) quantities.push(`收: ${match[0]}`);
        }

        const newRecord = {
            id: Date.now(),
            date: new Date().toLocaleDateString(),
            action: actions.length > 0 ? actions.join(' + ') : '其他',
            quantity: quantities.length > 0 ? quantities.join(', ') : '-',
            crop: detectedCrop,
            note: input
        };

        setRecords([newRecord, ...records]);
        setInput('');
        setIsProcessing(false);
    };

    const handleDelete = (id) => {
        setRecords(records.filter(r => r.id !== id));
    };

    return (
        <div className="pb-24 space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-white mb-2">智慧田間紀錄</h1>
                <p className="text-gray-400">用說的、用打的，AI 自動幫你整理成表格</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Input Section */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 shadow-xl sticky top-24">
                        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <Edit3 className="text-starlight" /> 新增紀錄
                        </h2>

                        <div className="space-y-4">
                            <textarea
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="試著輸入：「今天幫番茄澆水 5 公升，並施肥 20 克」..."
                                className="w-full h-40 bg-black/20 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-starlight resize-none placeholder:text-gray-500"
                            />

                            <button
                                onClick={processInput}
                                disabled={isProcessing || !input.trim()}
                                className="w-full bg-starlight text-deepPurple font-bold py-3 rounded-xl hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isProcessing ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-deepPurple border-t-transparent rounded-full animate-spin" />
                                        AI 解析中...
                                    </>
                                ) : (
                                    <>
                                        <Send size={20} />
                                        送出紀錄
                                    </>
                                )}
                            </button>

                            <div className="text-xs text-gray-500 text-center">
                                * 支援自然語言輸入，AI 自動辨識作物與動作
                            </div>
                        </div>
                    </div>
                </div>

                {/* List Section */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-6 min-h-[500px]">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                            <Calendar className="text-neonPurple" /> 近期紀錄
                        </h3>

                        <div className="space-y-3">
                            <AnimatePresence>
                                {records.map((record) => (
                                    <motion.div
                                        key={record.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="bg-black/20 border border-white/5 rounded-xl p-4 flex items-center justify-between group hover:bg-white/5 transition-colors"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={`p-3 rounded-full ${record.action.includes('澆水') ? 'bg-blue-500/20 text-blue-300' : record.action.includes('施肥') ? 'bg-green-500/20 text-green-300' : 'bg-gray-500/20 text-gray-300'}`}>
                                                {record.action.includes('澆水') ? <Droplets size={20} /> : record.action.includes('施肥') ? <Sprout size={20} /> : <Check size={20} />}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="font-bold text-white">{record.action}</span>
                                                    <span className="text-xs bg-white/10 px-2 py-0.5 rounded text-starlight">{record.crop}</span>
                                                </div>
                                                <p className="text-sm text-gray-400">{record.note}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-6">
                                            <div className="text-right">
                                                <p className="text-lg font-bold text-white">{record.quantity}</p>
                                                <p className="text-xs text-gray-500">{record.date}</p>
                                            </div>
                                            <button
                                                onClick={() => handleDelete(record.id)}
                                                className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {records.length === 0 && (
                                <div className="text-center text-gray-500 py-20">
                                    尚無紀錄，試著輸入第一筆資料吧！
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SmartRecords;
