import React, { useState } from 'react';
import { FileText, Download, Loader2, TrendingUp, AlertTriangle, Sprout, CheckCircle } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { motion, AnimatePresence } from 'framer-motion';

const Reports = () => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [reportData, setReportData] = useState(null);
    const [isDownloading, setIsDownloading] = useState(false);

    const generateReport = async () => {
        setIsGenerating(true);
        // Simulate AI generation
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Fetch data from localStorage
        const smartRecords = JSON.parse(localStorage.getItem('agri_insight_smart_records') || '[]');
        const salesRecords = JSON.parse(localStorage.getItem('agri_insight_records') || '[]');

        // Calculate Financials
        const totalRevenue = salesRecords.reduce((sum, r) => sum + (Number(r.total) || 0), 0);
        const totalCost = salesRecords.reduce((sum, r) => sum + (Number(r.cost) || 0), 0);
        const totalProfit = totalRevenue - totalCost;

        const mockData = {
            date: new Date().toLocaleDateString(),
            growth: '本週作物生長狀況良好，葉片色澤飽滿，株高平均增加 5cm。',
            risk: '低風險。惟近期濕度較高，需留意真菌性病害。',
            suggestions: '建議維持目前灌溉頻率，並可適度補充鉀肥以增強抗病力。',
            yield: '預估本季產量可達 1,200 kg，較去年同期成長 15%。',
            score: 88,
            smartRecords: smartRecords.slice(0, 5),
            salesRecords: salesRecords.slice(0, 5),
            financials: {
                revenue: totalRevenue,
                profit: totalProfit
            }
        };

        setReportData(mockData);
        setIsGenerating(false);
    };

    const downloadPDF = async () => {
        if (!reportData) return;
        setIsDownloading(true);

        try {
            // 使用 html2canvas 將報告預覽區域轉換為圖片
            const reportElement = document.getElementById('pdf-content');
            const canvas = await html2canvas(reportElement, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff'
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');

            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            const imgWidth = pageWidth - 20; // 左右各留10mm邊距
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            let heightLeft = imgHeight;
            let position = 10; // 上邊距10mm

            // 第一頁
            pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
            heightLeft -= (pageHeight - 20);

            // 如果內容超過一頁，自動分頁
            while (heightLeft > 0) {
                position = heightLeft - imgHeight + 10;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
                heightLeft -= (pageHeight - 20);
            }

            pdf.save(`農緣洞見_Report_${reportData.date.replace(/\//g, '-')}.pdf`);
        } catch (error) {
            console.error('PDF Generation Error:', error);
            alert('報告生成失敗：' + error.message);
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <div className="pb-24 space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-white mb-2">AI 自動報告</h1>
                <p className="text-gray-400">一鍵生成專業種植週報與風險評估</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Control Panel */}
                <div className="space-y-6">
                    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-xl">
                        <div className="flex flex-col items-center text-center space-y-6">
                            <div className="bg-starlight/20 p-6 rounded-full">
                                <FileText size={48} className="text-starlight" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-white mb-2">生成本週報告</h2>
                                <p className="text-gray-400">AI 將分析您的種植數據、天氣狀況與影像紀錄，<br />自動產出完整的分析報告。</p>
                            </div>

                            <button
                                onClick={generateReport}
                                disabled={isGenerating}
                                className="w-full bg-gradient-to-r from-starlight to-neonPurple text-white font-bold py-4 rounded-xl shadow-lg shadow-purple-900/50 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isGenerating ? (
                                    <>
                                        <Loader2 className="animate-spin" />
                                        AI 撰寫中...
                                    </>
                                ) : (
                                    <>
                                        <Sprout size={20} />
                                        立即生成
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Preview Panel */}
                <div className="bg-white/5 border border-white/10 rounded-3xl p-8 min-h-[500px] flex flex-col">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <CheckCircle className="text-starlight" /> 報告預覽
                    </h3>

                    <AnimatePresence mode="wait">
                        {reportData ? (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex-1 space-y-6"
                            >
                                {/* 隱藏的 PDF 內容區域 - 用於轉換成圖片 */}
                                <div id="pdf-content" style={{
                                    position: 'absolute',
                                    left: '-9999px',
                                    width: '800px',
                                    backgroundColor: 'white',
                                    padding: '40px',
                                    fontFamily: 'Arial, sans-serif'
                                }}>
                                    <div style={{ marginBottom: '30px', borderBottom: '2px solid #ddd', paddingBottom: '20px' }}>
                                        <h1 style={{ fontSize: '32px', color: '#2c3e50', margin: 0 }}>農緣洞見 智慧種植週報</h1>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '15px', fontSize: '14px', color: '#666' }}>
                                            <span>報告日期: {reportData.date}</span>
                                            <span style={{ fontSize: '24px', color: '#9b59b6', fontWeight: 'bold' }}>健康評分: {reportData.score}</span>
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: '25px' }}>
                                        <h2 style={{ fontSize: '20px', color: '#2c3e50', marginBottom: '10px' }}>1. 財務總覽</h2>
                                        <div style={{ fontSize: '14px', color: '#333' }}>
                                            <p>本季總營收: NT$ {reportData.financials.revenue.toLocaleString()}</p>
                                            <p>本季總利潤: NT$ {reportData.financials.profit.toLocaleString()}</p>
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: '25px' }}>
                                        <h2 style={{ fontSize: '18px', color: '#27ae60', marginBottom: '10px' }}>2. 生長狀況</h2>
                                        <p style={{ fontSize: '13px', color: '#555', lineHeight: '1.6' }}>{reportData.growth}</p>
                                    </div>

                                    <div style={{ marginBottom: '25px' }}>
                                        <h2 style={{ fontSize: '18px', color: '#f39c12', marginBottom: '10px' }}>3. 風險評估</h2>
                                        <p style={{ fontSize: '13px', color: '#555', lineHeight: '1.6' }}>{reportData.risk}</p>
                                    </div>

                                    <div style={{ marginBottom: '25px' }}>
                                        <h2 style={{ fontSize: '18px', color: '#3498db', marginBottom: '10px' }}>4. AI 建議</h2>
                                        <p style={{ fontSize: '13px', color: '#555', lineHeight: '1.6' }}>{reportData.suggestions}</p>
                                    </div>

                                    <div style={{ marginBottom: '25px' }}>
                                        <h2 style={{ fontSize: '18px', color: '#9b59b6', marginBottom: '10px' }}>5. 產量預測</h2>
                                        <p style={{ fontSize: '13px', color: '#555', lineHeight: '1.6' }}>{reportData.yield}</p>
                                    </div>

                                    {reportData.smartRecords.length > 0 && (
                                        <div style={{ marginBottom: '25px' }}>
                                            <h2 style={{ fontSize: '18px', color: '#27ae60', marginBottom: '10px' }}>6. 近期田間作業</h2>
                                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                                                <thead>
                                                    <tr style={{ backgroundColor: '#27ae60', color: 'white' }}>
                                                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>日期</th>
                                                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>作物</th>
                                                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>動作</th>
                                                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>數量/備註</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {reportData.smartRecords.map((r, i) => (
                                                        <tr key={i}>
                                                            <td style={{ padding: '8px', border: '1px solid #ddd' }}>{r.date}</td>
                                                            <td style={{ padding: '8px', border: '1px solid #ddd' }}>{r.crop}</td>
                                                            <td style={{ padding: '8px', border: '1px solid #ddd' }}>{r.action}</td>
                                                            <td style={{ padding: '8px', border: '1px solid #ddd' }}>{r.quantity !== '-' ? r.quantity : r.note}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}

                                    {reportData.salesRecords.length > 0 && (
                                        <div style={{ marginBottom: '25px' }}>
                                            <h2 style={{ fontSize: '18px', color: '#3498db', marginBottom: '10px' }}>7. 近期銷售紀錄</h2>
                                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                                                <thead>
                                                    <tr style={{ backgroundColor: '#3498db', color: 'white' }}>
                                                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>日期</th>
                                                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>作物</th>
                                                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>單價</th>
                                                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>數量</th>
                                                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>總額</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {reportData.salesRecords.map((r, i) => (
                                                        <tr key={i}>
                                                            <td style={{ padding: '8px', border: '1px solid #ddd' }}>{r.date}</td>
                                                            <td style={{ padding: '8px', border: '1px solid #ddd' }}>{r.crop}</td>
                                                            <td style={{ padding: '8px', border: '1px solid #ddd' }}>NT${r.price}</td>
                                                            <td style={{ padding: '8px', border: '1px solid #ddd' }}>{r.quantity} kg</td>
                                                            <td style={{ padding: '8px', border: '1px solid #ddd' }}>NT${r.total}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}

                                    <div style={{ marginTop: '40px', fontSize: '11px', color: '#999', textAlign: 'center' }}>
                                        本報告由 農緣洞見 AI 系統自動生成，僅供參考。
                                    </div>
                                </div>

                                {/* 實際顯示的預覽區域 */}
                                <div className="flex justify-between items-end border-b border-white/10 pb-4">
                                    <div>
                                        <p className="text-sm text-gray-400">報告日期</p>
                                        <p className="text-xl font-bold text-white">{reportData.date}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm text-gray-400">健康評分</p>
                                        <p className="text-3xl font-bold text-starlight">{reportData.score}</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="bg-black/20 p-4 rounded-xl">
                                        <h4 className="text-starlight font-semibold mb-2 flex items-center gap-2">
                                            <Sprout size={16} /> 生長狀況
                                        </h4>
                                        <p className="text-gray-300 text-sm">{reportData.growth}</p>
                                    </div>

                                    <div className="bg-black/20 p-4 rounded-xl">
                                        <h4 className="text-yellow-400 font-semibold mb-2 flex items-center gap-2">
                                            <AlertTriangle size={16} /> 風險評估
                                        </h4>
                                        <p className="text-gray-300 text-sm">{reportData.risk}</p>
                                    </div>

                                    <div className="bg-black/20 p-4 rounded-xl">
                                        <h4 className="text-blue-400 font-semibold mb-2 flex items-center gap-2">
                                            <TrendingUp size={16} /> 產量預測
                                        </h4>
                                        <p className="text-gray-300 text-sm">{reportData.yield}</p>
                                    </div>

                                    <div className="bg-black/20 p-4 rounded-xl">
                                        <h4 className="text-green-400 font-semibold mb-2 flex items-center gap-2">
                                            <FileText size={16} /> 財務摘要
                                        </h4>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-300">本季總營收</span>
                                            <span className="text-white font-bold">NT$ {reportData.financials.revenue.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between text-sm mt-1">
                                            <span className="text-gray-300">本季總利潤</span>
                                            <span className="text-starlight font-bold">NT$ {reportData.financials.profit.toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 mt-auto">
                                    <button
                                        onClick={downloadPDF}
                                        disabled={isDownloading}
                                        className="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isDownloading ? (
                                            <>
                                                <Loader2 className="animate-spin" size={20} />
                                                下載中...
                                            </>
                                        ) : (
                                            <>
                                                <Download size={20} />
                                                下載 PDF 報告
                                            </>
                                        )}
                                    </button>
                                    <p className="text-xs text-gray-500 text-center mt-2">
                                        * PDF 以圖片格式輸出，確保中文完整顯示
                                    </p>
                                </div>
                            </motion.div>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-gray-500 space-y-4">
                                <div className="w-16 h-16 border-2 border-dashed border-gray-600 rounded-xl flex items-center justify-center">
                                    <FileText size={32} />
                                </div>
                                <p>尚未生成報告</p>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default Reports;
