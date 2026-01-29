
import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, Upload, Utensils, Search, Heart, AlertCircle, RefreshCw, 
  ExternalLink, Sparkles, Star, FileText, Lightbulb, Flame, 
  ShieldAlert, BookOpen, ChevronRight, Info, ClipboardList, Key,
  ChevronDown
} from 'lucide-react';
import { AppState, HealthStatus } from './types';
import { analyzeMeal, searchRestaurantInfo } from './geminiService';
import { ResultCard } from './components/ResultCard';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

type Tab = 'analyze' | 'guide';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('analyze');
  const [hasKey, setHasKey] = useState<boolean>(true);
  const [state, setState] = useState<AppState>({
    isAnalyzing: false,
    result: null,
    error: null,
    imagePreview: null,
  });
  const [inputText, setInputText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasKey(selected);
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
      await window.aistudio.openSelectKey();
      setHasKey(true); // Assume success per race condition rule
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      const base64Data = base64.split(',')[1];
      setState(prev => ({ ...prev, imagePreview: base64, isAnalyzing: true, error: null }));
      
      try {
        const result = await analyzeMeal({
          imageBase64: base64Data,
          mimeType: file.type
        });
        setState(prev => ({ ...prev, result, isAnalyzing: false }));
      } catch (err: any) {
        if (err.message.includes("Requested entity was not found")) {
          setHasKey(false);
          setState(prev => ({ ...prev, isAnalyzing: false, error: "請先選擇有效的付費 API 金鑰以使用進階分析功能。" }));
        } else {
          setState(prev => ({ ...prev, isAnalyzing: false, error: err.message }));
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTextSubmit = async () => {
    if (!inputText.trim()) return;
    setState(prev => ({ ...prev, isAnalyzing: true, error: null, result: null, imagePreview: null }));
    
    try {
      let result;
      if (inputText.length < 50 && !inputText.includes('\n')) {
        result = await searchRestaurantInfo(inputText);
      } else {
        result = await analyzeMeal({ text: inputText });
      }
      setState(prev => ({ ...prev, result, isAnalyzing: false }));
    } catch (err: any) {
      setState(prev => ({ ...prev, isAnalyzing: false, error: err.message }));
    }
  };

  const reset = () => {
    setState({
      isAnalyzing: false,
      result: null,
      error: null,
      imagePreview: null,
    });
    setInputText('');
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  };

  const DietaryGuideView = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-right duration-500">
      <section>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-red-100 rounded-lg text-red-600">
            <ShieldAlert size={24} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">禁忌清單：痛風 (Gout)</h2>
        </div>
        <div className="bg-white rounded-3xl p-6 shadow-xl border border-red-50 space-y-4">
          <p className="text-slate-500 text-sm italic">高普林飲食會導致尿酸升高，應嚴格避免或限制以下食物：</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <h4 className="font-bold text-red-700 mb-2 flex items-center gap-2">
                <AlertCircle size={16} /> 嚴格禁止 (紅燈)
              </h4>
              <ul className="text-sm text-slate-600 space-y-1.5 list-disc pl-4">
                <li>動物內臟（肝、腰、心、腦、胰）</li>
                <li>肉汁、濃肉湯、雞精、牛肉精</li>
                <li>特定海鮮（白帶魚、皮刀魚、蛤蜊、干貝）</li>
                <li>各式酒類（尤其是啤酒）</li>
              </ul>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <h4 className="font-bold text-orange-600 mb-2 flex items-center gap-2">
                <Info size={16} /> 應予限制 (黃燈)
              </h4>
              <ul className="text-sm text-slate-600 space-y-1.5 list-disc pl-4">
                <li>乾豆類（黃豆、蠶豆、紅豆）</li>
                <li>部分蔬菜（蘆筍、紫菜、菇類、豆苗）</li>
                <li>含果糖飲料（會干擾尿酸排泄）</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
            <Heart size={24} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">禁忌清單：高血壓</h2>
        </div>
        <div className="bg-white rounded-3xl p-6 shadow-xl border border-blue-50 space-y-4">
          <p className="text-slate-500 text-sm italic">高鈉飲食會造成水分滯留，增加血管壓力：</p>
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <h4 className="font-bold text-red-700 mb-2">高鹽分「隱形殺手」</h4>
              <div className="flex flex-wrap gap-2">
                {['醃漬蔬菜', '罐頭食品', '加工肉類', '泡麵', '即食濃湯', '沾醬(辣椒醬/沙茶)'].map((tag) => (
                  <span key={tag} className="px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-bold border border-red-100">{tag}</span>
                ))}
              </div>
            </div>
            <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 text-sm text-blue-800">
              <span className="font-bold">DASH 飲食建議：</span> 優先選擇新鮮食材而非加工品。點餐時備註「少鹽、不加味精、醬汁另外放」。
            </div>
          </div>
        </div>
      </section>

      <section className="pb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-yellow-100 rounded-lg text-yellow-600">
            <Star size={24} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">禁忌清單：高血糖</h2>
        </div>
        <div className="bg-white rounded-3xl p-6 shadow-xl border border-yellow-50 space-y-4">
          <p className="text-slate-500 text-sm italic">高 GI (升糖指數) 食物會導致血糖波動劇烈：</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border-2 border-yellow-100 rounded-2xl bg-white">
              <h4 className="font-bold text-slate-800 mb-3 flex items-center justify-between">
                <span>避開高 GI 食物</span>
                <ChevronRight size={16} className="text-yellow-500" />
              </h4>
              <ul className="text-sm text-slate-600 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-red-500 font-bold">✕</span> 
                  <span>精緻澱粉 (白米飯、白麵包、蛋糕)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-500 font-bold">✕</span> 
                  <span>含糖飲品 (含糖手搖飲、果汁、汽水)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-500 font-bold">✕</span> 
                  <span>勾芡類食物 (大腸麵線、酸辣湯)</span>
                </li>
              </ul>
            </div>
            <div className="p-4 border-2 border-green-100 rounded-2xl bg-green-50/30">
              <h4 className="font-bold text-slate-800 mb-3 flex items-center justify-between">
                <span>優選替代方案</span>
                <ChevronRight size={16} className="text-green-500" />
              </h4>
              <ul className="text-sm text-slate-600 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-green-500 font-bold">✓</span> 
                  <span>全穀雜糧 (糙米、燕麥、蕎麥)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 font-bold">✓</span> 
                  <span>富含纖維之蔬菜 (綠葉蔬菜)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 font-bold">✓</span> 
                  <span>優質蛋白 (豆腐、水煮魚、雞胸肉)</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 pb-32 font-['Noto_Sans_TC',_sans-serif]">
      {/* Header */}
      <header className="text-center mb-10">
        <div className="inline-flex items-center justify-center p-3 bg-emerald-100 rounded-2xl mb-4 text-emerald-600 shadow-inner">
          <Utensils size={32} />
        </div>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">健食 AI</h1>
        <p className="mt-2 text-slate-500 font-medium">
          守護 <span className="text-emerald-600 font-bold underline decoration-emerald-200">痛風與三高</span> 患者的每一餐
        </p>
      </header>

      {/* API Key Selection Warning */}
      {!hasKey && (
        <div className="mb-8 p-6 bg-amber-50 rounded-3xl border-2 border-amber-200 shadow-lg animate-bounce-short">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-amber-100 rounded-2xl text-amber-600">
              <Key size={24} />
            </div>
            <div>
              <h3 className="font-black text-amber-900 mb-1">需要 API 金鑰</h3>
              <p className="text-amber-800 text-sm mb-4">使用進階連網與 Pro 分析模型需要您選擇付費專案的金鑰。</p>
              <button 
                onClick={handleSelectKey}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-6 rounded-xl transition-all shadow-md flex items-center gap-2"
              >
                <Key size={18} /> 選擇金鑰
              </button>
              <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="text-xs text-amber-600 underline block mt-2">瞭解計費說明</a>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      {activeTab === 'analyze' ? (
        <>
          {!state.result && !state.isAnalyzing && (
            <div className="space-y-6 animate-in fade-in duration-500">
              {/* Main Input Section */}
              <div className="bg-white rounded-3xl shadow-2xl shadow-emerald-900/10 p-8 border border-slate-50 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-2 h-full bg-emerald-500"></div>
                <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <Sparkles size={22} className="text-emerald-500" />
                  智能健康分析
                </h2>
                
                <div className="grid grid-cols-3 gap-4 mb-8">
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border-2 border-slate-100 hover:border-emerald-500 hover:bg-emerald-50 transition-all group text-center shadow-sm"
                  >
                    <div className="p-3 bg-slate-50 rounded-full group-hover:bg-emerald-100 transition-colors">
                      <Camera size={24} className="text-slate-500 group-hover:text-emerald-600" />
                    </div>
                    <span className="text-xs font-bold text-slate-600">拍攝餐點</span>
                  </button>
                  
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border-2 border-slate-100 hover:border-emerald-500 hover:bg-emerald-50 transition-all group text-center shadow-sm"
                  >
                    <div className="p-3 bg-slate-50 rounded-full group-hover:bg-emerald-100 transition-colors">
                      <FileText size={24} className="text-slate-500 group-hover:text-emerald-600" />
                    </div>
                    <span className="text-xs font-bold text-slate-600">營養標示</span>
                  </button>

                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center justify-center gap-3 p-5 rounded-2xl border-2 border-slate-100 hover:border-emerald-500 hover:bg-emerald-50 transition-all group text-center shadow-sm"
                  >
                    <div className="p-3 bg-slate-50 rounded-full group-hover:bg-emerald-100 transition-colors">
                      <Upload size={24} className="text-slate-500 group-hover:text-emerald-600" />
                    </div>
                    <span className="text-xs font-bold text-slate-600">餐廳菜單</span>
                  </button>

                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                    className="hidden" 
                    accept="image/*"
                  />
                </div>

                <div className="relative">
                  <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
                    <Search size={20} className="text-slate-400" />
                  </div>
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="輸入餐廳名稱、食物、或標示內容..."
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-3xl py-4 pl-14 pr-4 min-h-[120px] focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all text-slate-700 placeholder:text-slate-400 font-medium"
                  />
                  <button
                    onClick={handleTextSubmit}
                    disabled={!inputText.trim()}
                    className="absolute bottom-4 right-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold py-3 px-6 rounded-2xl transition-all shadow-xl shadow-emerald-600/30 active:scale-95 flex items-center gap-2"
                  >
                    <Search size={18} /> AI 檢索
                  </button>
                </div>
              </div>

              {/* Quick Health Tips */}
              <div className="bg-emerald-900 rounded-3xl p-8 text-white overflow-hidden relative shadow-2xl">
                <div className="relative z-10">
                  <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                    <Heart size={24} className="fill-emerald-400 text-emerald-400" />
                    實時健康把關
                  </h3>
                  <p className="text-emerald-100 text-sm mb-6 leading-relaxed">
                    AI 已連線至雲端資料庫。上傳產品背面「營養標示」照片，我們能精準辨識鈉、糖、與各項成分。
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/10 p-4 rounded-2xl border border-white/10 backdrop-blur-sm">
                      <span className="text-[10px] uppercase font-black text-emerald-400 block mb-2 tracking-widest">連線狀態</span>
                      <div className="flex items-center gap-2 text-sm font-bold">
                        <div className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.5)]"></div>
                        雲端 AI 已就緒
                      </div>
                    </div>
                    <div className="bg-white/10 p-4 rounded-2xl border border-white/10 backdrop-blur-sm">
                      <span className="text-[10px] uppercase font-black text-emerald-400 block mb-2 tracking-widest">標籤分析</span>
                      <div className="flex items-center gap-2 text-sm font-bold">
                        <ClipboardList size={16} className="text-yellow-400" />
                        深度數值拆解
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Loading State */}
          {state.isAnalyzing && (
            <div className="flex flex-col items-center justify-center py-24 animate-in fade-in zoom-in duration-300">
              <div className="relative">
                <div className="w-24 h-24 border-8 border-emerald-100 border-t-emerald-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Search size={32} className="text-emerald-600 animate-pulse" />
                </div>
              </div>
              <h3 className="mt-8 font-black text-slate-800 text-2xl">正在讀取並比對數據...</h3>
              <p className="text-slate-500 mt-2 font-medium">正在為您進行營養成分與代謝風險評估</p>
            </div>
          )}

          {/* Result Section */}
          {state.result && !state.isAnalyzing && (
            <div className="animate-in slide-in-from-bottom duration-500 space-y-6">
              <div className="flex justify-between items-center bg-white p-5 rounded-3xl border border-slate-100 shadow-lg">
                <button onClick={reset} className="bg-slate-50 text-slate-600 hover:bg-emerald-50 hover:text-emerald-600 transition-all flex items-center gap-2 py-2 px-5 rounded-2xl text-sm font-bold">
                    <RefreshCw size={18} /> 重新分析
                </button>
                <div className="px-4 py-2 bg-emerald-50 text-emerald-700 text-xs font-black rounded-full flex items-center gap-2">
                  <Star size={14} className="fill-emerald-500" /> {state.result.isNutritionLabel ? '標籤深度解析' : 'AI 專家已連線'}
                </div>
              </div>

              {/* Health Score Header */}
              <div className="bg-white rounded-[40px] shadow-2xl p-10 border border-slate-50 text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500"></div>
                <div className="h-56 w-full flex items-center justify-center mb-6 relative z-10">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { value: state.result.restaurantSuitabilityScore || 0 },
                          { value: 100 - (state.result.restaurantSuitabilityScore || 0) }
                        ]}
                        cx="50%"
                        cy="80%"
                        startAngle={180}
                        endAngle={0}
                        innerRadius={90}
                        outerRadius={130}
                        paddingAngle={0}
                        dataKey="value"
                      >
                        <Cell fill={getScoreColor(state.result.restaurantSuitabilityScore || 0)} />
                        <Cell fill="#f8fafc" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute top-[65%] left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                    <span className="text-6xl font-black text-slate-800 tabular-nums">{state.result.restaurantSuitabilityScore || 0}%</span>
                    <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] mt-1">HEALTH SCORE</p>
                  </div>
                </div>
                
                <h2 className="text-2xl font-black text-slate-800 mb-4 relative z-10 leading-tight">
                  {state.result.isNutritionLabel ? '產品營養安全評估' : state.result.restaurantSummary}
                </h2>
                <div className="bg-slate-50 rounded-3xl p-6 text-slate-700 text-base italic leading-relaxed relative z-10 border border-slate-100 shadow-inner">
                  「{state.result.dietitianAdvice}」
                </div>
              </div>

              {/* AI General Insights Section */}
              {state.result.aiGeneralInsights && state.result.aiGeneralInsights.length > 0 && (
                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl relative">
                  <div className="absolute top-8 right-8">
                    <Lightbulb size={32} className="text-yellow-400 opacity-20" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <Lightbulb size={24} className="text-yellow-500" />
                    AI 個人化叮嚀
                  </h3>
                  <div className="space-y-4">
                    {state.result.aiGeneralInsights.map((insight, idx) => (
                      <div key={idx} className="flex gap-4 items-start p-4 bg-emerald-50/50 rounded-2xl border border-emerald-50">
                        <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 font-black text-sm shadow-lg shadow-emerald-200">
                          {idx + 1}
                        </div>
                        <p className="text-slate-700 font-medium leading-relaxed pt-1">{insight}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Image Preview */}
              {state.imagePreview && (
                <div className="rounded-[40px] overflow-hidden shadow-2xl border-4 border-white h-72 relative group">
                  <img src={state.imagePreview} alt="Analyzed meal" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent flex items-end p-8">
                    <div className="text-white space-y-2">
                      <div className="flex items-center gap-2 text-sm font-bold">
                        <Star size={16} className="fill-yellow-400 text-yellow-400" /> 
                        {state.result.isNutritionLabel ? '已成功擷取營養標示數值' : 'AI 視覺深度掃描：已識別食材細節'}
                      </div>
                      <div className="flex items-center gap-2 text-xs font-medium opacity-90">
                        <Flame size={14} className="text-orange-400" />
                        數值與代謝風險比對完畢
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* List of analyzed items (Nutrients or Food Items) */}
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-slate-800 px-2 flex items-center gap-2 mt-4">
                  {state.result.isNutritionLabel ? <ClipboardList size={22} className="text-emerald-500" /> : <Utensils size={22} className="text-emerald-500" />}
                  {state.result.isNutritionLabel ? '各項營養指標拆解' : '詳細成分剖析'}
                </h3>
                {state.result.foodItems?.length > 0 ? (
                  state.result.foodItems.map((item, idx) => (
                    <ResultCard key={idx} item={item} />
                  ))
                ) : (
                  <div className="p-12 text-center text-slate-400 bg-white rounded-3xl border border-slate-100 italic font-medium">
                    無法讀取數值，請確保圖片清晰且包含完整的營養標示表格。
                  </div>
                )}
              </div>

              {/* Grounding Sources */}
              {state.result.groundingSources && state.result.groundingSources.length > 0 && (
                <div className="bg-slate-100 rounded-3xl p-8 border border-slate-200 mb-8">
                  <h4 className="text-xs font-black text-slate-500 mb-4 flex items-center gap-2 uppercase tracking-widest">
                    <Search size={14} /> 醫學文獻與連線參考來源
                  </h4>
                  <div className="space-y-3">
                    {state.result.groundingSources.map((source, idx) => (
                      <a 
                        key={idx} 
                        href={source.uri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-200 hover:border-emerald-300 hover:text-emerald-700 transition-all group shadow-sm"
                      >
                        <span className="text-sm font-bold truncate pr-4">{source.title}</span>
                        <ExternalLink size={16} className="shrink-0 opacity-30 group-hover:opacity-100 transition-opacity" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        <DietaryGuideView />
      )}

      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 w-full bg-white/80 backdrop-blur-xl border-t border-slate-100 px-6 py-4 flex justify-around items-center z-50 shadow-[0_-10px_25px_-5px_rgba(0,0,0,0.05)]">
        <button 
          onClick={() => setActiveTab('analyze')}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'analyze' ? 'text-emerald-600 scale-110' : 'text-slate-400'}`}
        >
          <div className={`p-2 rounded-xl ${activeTab === 'analyze' ? 'bg-emerald-100 shadow-inner' : 'bg-transparent'}`}>
            <Utensils size={24} className={activeTab === 'analyze' ? 'fill-emerald-600/20' : ''} />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest">分析助手</span>
        </button>
        <button 
          onClick={() => setActiveTab('guide')}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'guide' ? 'text-emerald-600 scale-110' : 'text-slate-400'}`}
        >
          <div className={`p-2 rounded-xl ${activeTab === 'guide' ? 'bg-emerald-100 shadow-inner' : 'bg-transparent'}`}>
            <BookOpen size={24} className={activeTab === 'guide' ? 'fill-emerald-600/20' : ''} />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest">飲食指南</span>
        </button>
      </nav>

      {/* Error Toast */}
      {state.error && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 w-full max-w-sm px-4 z-[100] animate-in slide-in-from-top duration-300">
          <div className="bg-red-600 text-white p-4 rounded-2xl shadow-2xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertCircle size={20} />
              <p className="text-xs font-bold leading-tight">{state.error}</p>
            </div>
            <button onClick={() => setState(s => ({...s, error: null}))} className="p-1 hover:bg-white/20 rounded-lg">
              <ChevronDown size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
