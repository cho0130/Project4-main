import React, { useState, useEffect } from 'react';
import { useWeather } from '../hooks/useWeather';
import { generateAdvice, analyzePlantImage } from '../services/aiLogic';
import { Send, Loader2, AlertTriangle, ThermometerSun, Trash2, Plus, Image as ImageIcon, Upload, Scan, FileWarning, Sprout, MapPin, Droplets, Book, ChevronLeft, ChevronRight, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AdviceCategory = ({ title, items, icon }) => {
    if (!items || items.length === 0) return null;
    return (
        <div className="bg-white/5 rounded-xl p-4 space-y-2">
            <h4 className="text-starlight font-semibold flex items-center gap-2">
                <span>{icon}</span> {title}
            </h4>
            <ul className="space-y-2">
                {items.map((item, i) => (
                    <li key={i} className="text-sm text-gray-300 flex gap-2">
                        <span className="text-starlight/50">•</span>
                        {item}
                    </li>
                ))}
            </ul>
        </div>
    );
};

const CropSelector = ({ value, onChange }) => {
    const COMMON_CROPS = ['高麗菜', '番茄', '小黃瓜', '水稻', '玉米', '青蔥', '草莓', '茄子', '苦瓜', '絲瓜'];
    const isCustom = value && !COMMON_CROPS.includes(value);

    return (
        <div className="space-y-2">
            <label className="text-sm text-gray-300 ml-1 flex items-center gap-1">
                <Sprout size={14} /> 種植作物
            </label>
            <select
                value={isCustom ? 'custom' : value}
                onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'custom') {
                        onChange('');
                    } else {
                        onChange(val);
                    }
                }}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-starlight appearance-none transition-all hover:bg-white/5"
            >
                <option value="" disabled className="bg-deepPurple">請選擇作物</option>
                {COMMON_CROPS.map(crop => (
                    <option key={crop} value={crop} className="bg-deepPurple">{crop}</option>
                ))}
                <option value="custom" className="bg-deepPurple">自行輸入...</option>
            </select>

            {/* Custom Input */}
            {(isCustom || value === '') && (
                <motion.input
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    type="text"
                    placeholder="請輸入作物名稱"
                    required
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-starlight placeholder:text-gray-600 mt-2"
                />
            )}
        </div>
    );
};

const SOIL_TYPES = ['壤土', '砂質土', '黏土', '有機土', '石礫土'];
const LOCATIONS = [
    '臺北市', '新北市', '桃園市', '臺中市', '臺南市', '高雄市',
    '基隆市', '新竹縣', '新竹市', '苗栗縣', '彰化縣', '南投縣',
    '雲林縣', '嘉義縣', '嘉義市', '屏東縣', '宜蘭縣', '花蓮縣',
    '臺東縣', '澎湖縣', '金門縣', '連江縣'
];

const AIAssistant = () => {
    const [formData, setFormData] = useState({
        location: '臺北市',
        soil: '壤土',
        crop: '',
        extra: ''
    });
    const [result, setResult] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [currentNote, setCurrentNote] = useState('');
    const [selectedImage, setSelectedImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [visionResult, setVisionResult] = useState(null);
    const [isVisionAnalyzing, setIsVisionAnalyzing] = useState(false);

    const [savedNotes, setSavedNotes] = useState(() => {
        const saved = localStorage.getItem('agri_insight_notes');
        return saved ? JSON.parse(saved) : [];
    });
    const [selectionBubble, setSelectionBubble] = useState({ visible: false, x: 0, y: 0, text: '' });
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [hasNewNotes, setHasNewNotes] = useState(false);

    useEffect(() => {
        localStorage.setItem('agri_insight_notes', JSON.stringify(savedNotes));
    }, [savedNotes]);

    useEffect(() => {
        const handleSelection = () => {
            const selection = window.getSelection();
            if (!selection || selection.isCollapsed) {
                setSelectionBubble(prev => ({ ...prev, visible: false }));
                return;
            }

            const text = selection.toString().trim();
            if (!text) return;

            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();

            setSelectionBubble({
                visible: true,
                x: rect.left + (rect.width / 2) + window.scrollX,
                y: rect.top + window.scrollY - 10,
                text
            });
        };

        document.addEventListener('mouseup', handleSelection);
        return () => document.removeEventListener('mouseup', handleSelection);
    }, []);

    const saveNote = () => {
        if (!currentNote.trim()) return;
        const newNote = {
            id: Date.now(),
            content: currentNote,
            date: new Date().toLocaleDateString(),
            location: formData.location,
            crop: formData.crop || '一般'
        };
        setSavedNotes([newNote, ...savedNotes]);
        setCurrentNote('');
        setHasNewNotes(true);
    };

    const addSelectionToNotes = () => {
        if (!selectionBubble.text) return;
        const newNote = {
            id: Date.now(),
            content: selectionBubble.text,
            date: new Date().toLocaleDateString(),
            location: formData.location,
            crop: formData.crop || '一般'
        };
        setSavedNotes([newNote, ...savedNotes]);
        setSelectionBubble(prev => ({ ...prev, visible: false }));
        window.getSelection().removeAllRanges();
        setHasNewNotes(true);
    };

    const deleteNote = (id) => {
        setSavedNotes(savedNotes.filter(n => n.id !== id));
    };

    const { weather } = useWeather(formData.location);

    const handleImageUpload = (e) => {
        const file = (e.target && e.target.files) ? e.target.files[0] : e;

        if (file && file instanceof File) {
            setSelectedImage(file);
            setPreviewUrl(URL.createObjectURL(file));
            setVisionResult(null);
        }
    };

    // Global Paste Handler
    useEffect(() => {
        const handlePaste = (e) => {
            const items = e.clipboardData.items;
            for (let i = 0; i < items.length; i++) {
                const item = items[i];
                if (item.type.indexOf('image') !== -1 || item.kind === 'file') {
                    const file = item.getAsFile();
                    if (file && file.type.startsWith('image/')) {
                        handleImageUpload(file);
                        break;
                    }
                }
            }
        };

        document.addEventListener('paste', handlePaste);
        return () => document.removeEventListener('paste', handlePaste);
    }, []);

    const handleVisionAnalyze = async () => {
        if (!selectedImage) return;
        setIsVisionAnalyzing(true);
        try {
            const result = await analyzePlantImage(selectedImage, formData.crop);
            setVisionResult(result);

            // Auto-fill crop if detected and field is empty
            if (result.detectedCrop && !formData.crop) {
                setFormData(prev => ({ ...prev, crop: result.detectedCrop }));
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsVisionAnalyzing(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!weather) return;

        setIsAnalyzing(true);
        try {
            const advice = await generateAdvice({
                ...formData,
                weather
            });
            setResult(advice);
        } catch (error) {
            console.error(error);
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="pb-24 space-y-8 relative">
            {/* Notebook Sidebar */}
            <motion.div
                initial={{ x: -320 }}
                animate={{ x: isSidebarOpen ? 0 : -320 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="fixed left-0 top-0 bottom-0 w-80 bg-black/95 backdrop-blur-xl border-r border-white/10 z-50 p-4 overflow-y-auto shadow-2xl pt-24"
            >
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <Book className="text-starlight" />
                        我的筆記本
                    </h3>
                    <button onClick={() => setIsSidebarOpen(false)} className="text-gray-400 hover:text-white">
                        <ChevronLeft />
                    </button>
                </div>

                <div className="space-y-3">
                    {savedNotes.length === 0 ? (
                        <p className="text-gray-500 text-center py-10">尚無筆記</p>
                    ) : (
                        savedNotes.map((note) => (
                            <div key={note.id} className="bg-white/5 border border-white/10 rounded-xl p-3 group hover:bg-white/10 transition-colors">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-xs text-starlight bg-starlight/10 px-2 py-0.5 rounded">{note.date}</span>
                                    <button
                                        onClick={() => deleteNote(note.id)}
                                        className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                                <p className="text-gray-200 text-sm line-clamp-3">{note.content}</p>
                                <div className="mt-2 flex gap-2 text-[10px] text-gray-500">
                                    <span>{note.crop}</span>
                                    <span>•</span>
                                    <span>{note.location}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </motion.div>

            {/* Sidebar Toggle Button */}
            <motion.button
                initial={{ x: 0 }}
                animate={{ x: isSidebarOpen ? 320 : 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                onClick={() => {
                    setIsSidebarOpen(!isSidebarOpen);
                    if (!isSidebarOpen) setHasNewNotes(false);
                }}
                className="fixed left-0 top-1/2 -translate-y-1/2 bg-starlight text-deepPurple p-2 rounded-r-xl shadow-lg z-30 hover:pl-4 transition-all"
            >
                <div className="relative">
                    {isSidebarOpen ? <ChevronLeft /> : <ChevronRight />}
                    {!isSidebarOpen && hasNewNotes && (
                        <span className="absolute -top-2 -right-2 w-3 h-3 bg-red-500 rounded-full animate-pulse border-2 border-black"></span>
                    )}
                </div>
            </motion.button>
            <header>
                <h1 className="text-3xl font-bold text-white mb-2">AI 農業助理</h1>
                <p className="text-gray-400">全方位的智慧種植顧問，整合影像診斷與環境分析</p>
            </header>

            {/* Global Settings Section */}
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 shadow-xl">
                <h2 className="text-starlight font-bold mb-4 flex items-center gap-2">
                    <span className="bg-starlight/20 p-1.5 rounded-lg"><Scan size={18} /></span>
                    基礎設定
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <label className="text-sm text-gray-300 ml-1 flex items-center gap-1">
                            <MapPin size={14} /> 地區
                        </label>
                        <select
                            value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-starlight transition-all hover:bg-white/5"
                        >
                            {LOCATIONS.map(loc => <option key={loc} value={loc} className="bg-deepPurple">{loc}</option>)}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm text-gray-300 ml-1 flex items-center gap-1">
                            <Droplets size={14} /> 土壤種類
                        </label>
                        <select
                            value={formData.soil}
                            onChange={(e) => setFormData({ ...formData, soil: e.target.value })}
                            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-starlight transition-all hover:bg-white/5"
                        >
                            {SOIL_TYPES.map(type => <option key={type} value={type} className="bg-deepPurple">{type}</option>)}
                        </select>
                    </div>
                    <CropSelector
                        value={formData.crop}
                        onChange={(val) => setFormData({ ...formData, crop: val })}
                    />
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Left Column: Vision Diagnosis */}
                <div className="space-y-6">
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-6 h-full flex flex-col">
                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <ImageIcon className="text-neonPurple" /> 圖片診斷
                        </h3>

                        <div
                            className={`flex-1 border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-all outline-none min-h-[300px] ${selectedImage ? 'border-starlight bg-starlight/10' : 'border-white/20 hover:border-starlight/50 hover:bg-white/5 focus:border-starlight focus:bg-white/5'}`}
                            tabIndex="0"
                            onPaste={(e) => {
                                const items = e.clipboardData.items;
                                for (let i = 0; i < items.length; i++) {
                                    const item = items[i];
                                    if (item.type.indexOf('image') !== -1 || item.kind === 'file') {
                                        const file = item.getAsFile();
                                        if (file && file.type.startsWith('image/')) {
                                            handleImageUpload(file);
                                            break;
                                        }
                                    }
                                }
                            }}
                        >
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageUpload}
                                className="hidden"
                                id="image-upload"
                            />

                            {previewUrl ? (
                                <div className="relative w-full h-full min-h-[250px] rounded-xl overflow-hidden group flex items-center justify-center bg-black/40">
                                    <img src={previewUrl} alt="Preview" className="max-w-full max-h-[300px] object-contain" />
                                    <label
                                        htmlFor="image-upload"
                                        className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white font-bold"
                                    >
                                        更換圖片
                                    </label>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-3 py-8 w-full">
                                    <div className="bg-white/10 p-4 rounded-full">
                                        <Upload size={32} className="text-starlight" />
                                    </div>
                                    <div>
                                        <p className="text-lg font-bold text-white mb-2">拖曳或貼上 (Ctrl+V) 圖片</p>
                                        <p className="text-sm text-gray-400 mb-4">AI 將自動分析病蟲害與生長狀況</p>
                                        <label
                                            htmlFor="image-upload"
                                            className="inline-block bg-starlight/20 hover:bg-starlight/30 text-starlight px-6 py-2 rounded-full cursor-pointer transition-colors font-semibold text-sm"
                                        >
                                            選擇檔案
                                        </label>
                                    </div>
                                </div>
                            )}
                        </div>

                        {selectedImage && (
                            <button
                                onClick={handleVisionAnalyze}
                                disabled={isVisionAnalyzing}
                                className="w-full bg-gradient-to-r from-starlight to-neonPurple text-white font-bold py-3 rounded-xl shadow-lg shadow-purple-900/50 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4"
                            >
                                {isVisionAnalyzing ? (
                                    <>
                                        <Scan className="animate-pulse" />
                                        AI 診斷中...
                                    </>
                                ) : (
                                    <>
                                        <Scan size={20} />
                                        開始診斷
                                    </>
                                )}
                            </button>
                        )}

                        <AnimatePresence>
                            {visionResult && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4 mt-6"
                                >
                                    <div className="flex items-center gap-3 border-b border-white/10 pb-3">
                                        <div className="bg-red-500/20 p-2 rounded-lg">
                                            <FileWarning className="text-red-400" size={24} />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-white">{visionResult.diseaseName}</h3>
                                            <div className="flex items-center gap-2 text-xs">
                                                <span className="bg-white/10 px-2 py-0.5 rounded text-gray-300">信心度: {Math.round(visionResult.confidence * 100)}%</span>
                                                <span className={`px-2 py-0.5 rounded ${visionResult.severity === '高度' ? 'bg-red-500/30 text-red-200' : visionResult.severity === '中度' ? 'bg-yellow-500/30 text-yellow-200' : 'bg-green-500/30 text-green-200'}`}>
                                                    嚴重程度: {visionResult.severity}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <h4 className="text-starlight font-semibold text-sm">處理建議</h4>
                                        <p className="text-gray-200 text-sm leading-relaxed bg-black/20 p-3 rounded-lg">
                                            {visionResult.advice}
                                        </p>
                                    </div>

                                    {visionResult.detectedCrop && (
                                        <div className="text-xs text-starlight/70 italic text-center">
                                            * AI 已自動將作物設定為「{visionResult.detectedCrop}」
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Right Column: Text Advice */}
                <div className="space-y-6">
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-6 h-full flex flex-col">
                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <Send className="text-neonPurple" /> 專業諮詢
                        </h3>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm text-gray-300 ml-1">補充資料 (選填)</label>
                                <textarea
                                    placeholder="例如：目前葉片有黃化現象，或是想詢問特定的施肥時機..."
                                    rows={6}
                                    value={formData.extra}
                                    onChange={(e) => setFormData({ ...formData, extra: e.target.value })}
                                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-starlight placeholder:text-gray-600 resize-none transition-all hover:bg-white/5"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isAnalyzing || !weather}
                                className="w-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isAnalyzing ? (
                                    <>
                                        <Loader2 className="animate-spin" />
                                        AI 思考中...
                                    </>
                                ) : (
                                    <>
                                        <Send size={20} />
                                        獲取種植建議
                                    </>
                                )}
                            </button>
                        </form>

                        <AnimatePresence>
                            {result && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mt-6 space-y-4"
                                >
                                    <div className="flex items-center gap-2 text-starlight">
                                        <div className="h-px flex-1 bg-starlight/30" />
                                        <span className="text-sm font-medium">分析結果</span>
                                        <div className="h-px flex-1 bg-starlight/30" />
                                    </div>

                                    <div className="bg-gradient-to-b from-purple-900/40 to-black/40 border border-starlight/20 rounded-2xl p-6 space-y-6">
                                        <div className="flex items-start gap-4">
                                            <div className="bg-starlight/20 p-3 rounded-full">
                                                <ThermometerSun className="text-starlight" size={24} />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-lg mb-1">{result.summary}</h3>
                                                <p className="text-sm text-gray-300">{result.weatherSummary}</p>
                                            </div>
                                        </div>

                                        {result.warnings.length > 0 && (
                                            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 space-y-2">
                                                <h4 className="text-red-300 font-semibold flex items-center gap-2">
                                                    <AlertTriangle size={18} />
                                                    注意事項
                                                </h4>
                                                <ul className="list-disc list-inside text-sm text-gray-300 space-y-1">
                                                    {result.warnings.map((w, i) => <li key={i}>{w}</li>)}
                                                </ul>
                                            </div>
                                        )}

                                        <div className="grid grid-cols-1 gap-4">
                                            <AdviceCategory title="水分管理" items={result.advice.water} icon="💧" />
                                            <AdviceCategory title="施肥建議" items={result.advice.fertilizer} icon="🌱" />
                                            <AdviceCategory title="病蟲害防治" items={result.advice.pest} icon="🐛" />
                                            <AdviceCategory title="一般照護" items={result.advice.general} icon="📋" />
                                        </div>

                                        {result.extraResponse && (
                                            <div className="text-sm text-gray-400 italic border-t border-white/10 pt-4">
                                                {result.extraResponse}
                                            </div>
                                        )}

                                        <div className="border-t border-white/10 pt-4 mt-4">
                                            <h4 className="text-starlight font-semibold mb-2 flex items-center gap-2">
                                                <span className="text-lg">📝</span> 重點筆記
                                            </h4>
                                            <div className="flex gap-2">
                                                <input
                                                    type="text"
                                                    value={currentNote}
                                                    onChange={(e) => setCurrentNote(e.target.value)}
                                                    placeholder="記錄重要事項..."
                                                    className="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:ring-1 focus:ring-starlight"
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') saveNote();
                                                    }}
                                                />
                                                <button
                                                    onClick={saveNote}
                                                    className="bg-starlight text-deepPurple px-4 py-2 rounded-xl font-bold hover:bg-white transition-colors"
                                                >
                                                    儲存
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>



            <AnimatePresence>
                {selectionBubble.visible && (
                    <motion.button
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        style={{
                            position: 'absolute',
                            left: selectionBubble.x,
                            top: selectionBubble.y,
                            transform: 'translate(-50%, -100%)',
                            zIndex: 100
                        }}
                        onClick={addSelectionToNotes}
                        className="bg-starlight text-deepPurple p-2 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center gap-1 font-bold text-xs whitespace-nowrap"
                    >
                        <Plus size={16} />
                        新增筆記
                    </motion.button>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AIAssistant;
