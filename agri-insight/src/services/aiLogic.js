export const generateAdvice = async ({ weather, soil, crop, location, extra }) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const temp = parseFloat(weather.temp);
    const humidity = parseInt(weather.humidity);
    const rain = parseFloat(weather.rain);

    let warnings = [];
    let advice = {
        water: [],
        fertilizer: [],
        pest: [],
        general: []
    };

    // Temperature logic
    if (temp > 30) {
        warnings.push('高溫警報：目前氣溫較高，請注意作物水分蒸發。');
        advice.water.push('建議在清晨或傍晚進行澆水，避免正午高溫時段。');
        advice.general.push('可考慮架設遮陽網，降低田間溫度。');
    } else if (temp < 15) {
        warnings.push('低溫特報：氣溫較低，請注意防寒措施。');
        advice.general.push('若種植熱帶作物，建議覆蓋防寒網或稻草。');
        advice.water.push('低溫時應減少澆水，避免根部寒害。');
    } else {
        advice.general.push('目前氣溫適中，適合大部分作物生長。');
    }

    // Humidity/Rain logic
    if (rain > 0 || humidity > 85) {
        warnings.push('濕度高/有雨：請注意排水，預防真菌病害。');
        advice.fertilizer.push('暫停施肥，避免肥料流失。');
        advice.pest.push('高濕環境易發病害，請巡視田間是否有霉斑。');
    } else if (humidity < 50) {
        advice.water.push('空氣乾燥：請增加灌溉頻率，保持土壤濕潤。');
        advice.pest.push('乾燥環境易發生蟎類害蟲，請注意葉背。');
    }

    // Soil logic
    if (soil === '砂質土') {
        advice.water.push('砂質土保水性較差，建議「少量多餐」式灌溉。');
        advice.fertilizer.push('建議施用有機肥改善土質結構，增加保水力。');
    } else if (soil === '黏土') {
        advice.water.push('黏土排水性較差，請特別注意田間排水，避免根部腐爛。');
        advice.general.push('中耕時可混入稻殼或粗砂，改善通氣性。');
    }

    // Crop specific (Mock - Enhanced)
    if (crop.includes('稻') || crop.includes('米')) {
        advice.pest.push('水稻種植需注意福壽螺防治，可施用苦茶粕。');
        advice.fertilizer.push('分櫱期建議補充氮肥，但不可過量以免倒伏。');
    } else if (crop.includes('菜')) {
        advice.pest.push('葉菜類生長快速，需注意斜紋夜蛾與蚜蟲防治。');
        advice.fertilizer.push('生長初期以氮肥為主，採收前一週停止施肥。');
    } else if (crop.includes('果') || crop.includes('茄') || crop.includes('瓜')) {
        advice.fertilizer.push('開花結果期需增加磷鉀肥比例，促進果實肥大。');
        advice.general.push('需注意整枝修剪，保持通風透光，減少病害。');
    }

    // General fallback if empty
    if (advice.water.length === 0) advice.water.push('依據土壤乾濕程度適時灌溉。');
    if (advice.fertilizer.length === 0) advice.fertilizer.push('依據作物生長階段補充適量基肥與追肥。');
    if (advice.pest.length === 0) advice.pest.push('定期巡田，及早發現病蟲害。');

    // AI Analysis Logic (Mock)
    let aiAnalysis = null;
    if (extra) {
        // Simple keyword matching for demo purposes
        if (extra.includes('黃') || extra.includes('枯')) {
            aiAnalysis = `針對您提到的「${extra}」，AI 初步診斷可能為營養缺乏或初期病害。建議檢查氮肥施用量，並注意水分管理。若症狀持續，建議拍攝葉片特寫進行影像診斷。`;
        } else if (extra.includes('蟲') || extra.includes('洞')) {
            aiAnalysis = `針對您提到的「${extra}」，AI 判斷可能遭受蟲害。建議懸掛黃色黏蟲紙進行監測，並檢查葉背是否有蟲卵。`;
        } else if (extra.includes('水') || extra.includes('乾')) {
            aiAnalysis = `針對您提到的「${extra}」，建議調整灌溉頻率。近期氣候變化較大，需特別注意土壤保水性。`;
        } else {
            aiAnalysis = `收到您關於「${extra}」的補充。AI 建議您持續觀察植株生長勢，並記錄每日變化。此情形通常與環境壓力有關，建議適度補充微量元素。`;
        }
    }

    return {
        summary: `針對 ${location} 的 ${crop} 種植建議`,
        weatherSummary: `目前天氣：${weather.weather}，氣溫 ${temp}°C，濕度 ${humidity}%`,
        warnings,
        advice, // Now an object with categories
        extraResponse: aiAnalysis // Return the specific AI analysis
    };
};

export const analyzePlantImage = async (imageFile, cropName) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    let crop = cropName;
    let isAutoDetected = false;

    // If no crop provided, simulate AI detection
    if (!crop) {
        const detectedCrops = ['番茄', '高麗菜', '草莓', '小黃瓜', '茄子', '辣椒'];
        crop = detectedCrops[Math.floor(Math.random() * detectedCrops.length)];
        isAutoDetected = true;
    }

    // Randomly select a disease scenario for demo
    const scenarios = [
        {
            diseaseName: `${crop}白粉病 (Powdery Mildew)`,
            confidence: 0.92,
            severity: '中度',
            advice: `偵測到${crop}葉片上有白色粉狀斑點，這是典型的白粉病徵兆。建議立即移除受感染葉片，並使用碳酸氫鉀溶液或硫磺製劑進行防治。保持通風良好，避免過度施用氮肥。`
        },
        {
            diseaseName: `${crop}葉枯病 (Leaf Blight)`,
            confidence: 0.85,
            severity: '高度',
            advice: `葉片出現大面積褐色枯斑，判斷為葉枯病。此病害在潮濕環境下蔓延迅速。請務必暫停灑水，避免孢子藉水飛濺傳播。建議噴灑銅劑或專用殺菌劑，並徹底清除田間病株殘體。`
        },
        {
            diseaseName: '健康植株',
            confidence: 0.96,
            severity: '無',
            advice: `目前未發現明顯病徵，AI 辨識此為${crop}且生長狀況良好。建議持續保持目前的水分與養分管理，並定期巡視田間以預防病蟲害發生。`
        }
    ];

    const result = scenarios[Math.floor(Math.random() * scenarios.length)];

    return {
        ...result,
        detectedCrop: isAutoDetected ? crop : null
    };
};
