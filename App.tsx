import React, { useState, useRef } from 'react';
import { TargetModel, PromptResult } from './types';
import { generatePromptFromText, generatePromptFromImage, generatePromptWithStyle, translatePrompt, editPromptWithInstruction } from './services/geminiService';
import { ModelSelector } from './components/ModelSelector';
import { PromptDisplay } from './components/PromptDisplay';
import { Image, Type as TypeIcon, Sparkles, Upload, ArrowRight, Wand2, RefreshCcw, Paintbrush, Send } from 'lucide-react';

type Tab = 'image' | 'text' | 'lora';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('image');
  const [selectedModel, setSelectedModel] = useState<TargetModel>(TargetModel.FLUX);
  const [isLoading, setIsLoading] = useState(false);
  const [translatingTarget, setTranslatingTarget] = useState<'chinese' | 'english' | null>(null);
  
  // Inputs
  const [inputText, setInputText] = useState('');
  const [styleReference, setStyleReference] = useState(''); // For LoRA mode
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  // Outputs
  const [result, setResult] = useState<PromptResult>({ chinese: '', english: '' });
  
  // Edit
  const [editInstruction, setEditInstruction] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      let data: PromptResult;
      
      if (activeTab === 'image') {
        if (!selectedImage) return;
        data = await generatePromptFromImage(selectedImage, selectedModel);
      } else if (activeTab === 'lora') {
        if (!inputText.trim() || !styleReference.trim()) return;
        data = await generatePromptWithStyle(inputText, styleReference, selectedModel);
      } else {
        if (!inputText.trim()) return;
        data = await generatePromptFromText(inputText, selectedModel);
      }
      
      setResult(data);
    } catch (error) {
      console.error(error);
      alert("生成失败，请重试。");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSyncTranslate = async (sourceLang: 'chinese' | 'english') => {
    const targetLang = sourceLang === 'chinese' ? 'english' : 'chinese';
    const sourceText = sourceLang === 'chinese' ? result.chinese : result.english;
    
    if (!sourceText.trim()) return;

    setTranslatingTarget(targetLang);
    try {
      const translatedText = await translatePrompt(
        sourceText, 
        targetLang === 'chinese' ? 'Chinese' : 'English', 
        selectedModel
      );
      
      setResult(prev => ({
        ...prev,
        [targetLang]: translatedText
      }));
    } catch (error) {
      console.error("Translation failed", error);
    } finally {
      setTranslatingTarget(null);
    }
  };
  
  const handleAIEdit = async () => {
    if (!result.english || !editInstruction.trim()) return;
    setIsEditing(true);
    try {
      // We use the English prompt as the source of truth for edits, but returning both languages
      const newResult = await editPromptWithInstruction(result.english, editInstruction, selectedModel);
      setResult(newResult);
      setEditInstruction('');
    } catch (error) {
      console.error("Edit failed", error);
      alert("AI 修改失败，请重试。");
    } finally {
      setIsEditing(false);
    }
  };

  const handleClear = () => {
    setResult({ chinese: '', english: '' });
    setSelectedImage(null);
    setInputText('');
    setStyleReference('');
    setEditInstruction('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Determine if generate button should be disabled
  const isGenerateDisabled = () => {
    if (isLoading) return true;
    if (activeTab === 'image') return !selectedImage;
    if (activeTab === 'lora') return !inputText.trim() || !styleReference.trim();
    return !inputText.trim();
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-gray-100 font-sans selection:bg-indigo-500/30">
      <header className="sticky top-0 z-20 bg-[#0a0a0c]/80 backdrop-blur-md border-b border-gray-800">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              ArtPrompt Pro <span className="text-xs font-normal text-gray-500 ml-1">专业版</span>
            </h1>
          </div>
          <div className="text-xs font-mono text-gray-500 border border-gray-800 px-3 py-1 rounded-full">
            AI 提示词工作台
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Navigation Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-gray-900/80 p-1.5 rounded-2xl border border-gray-800 inline-flex flex-wrap justify-center gap-1">
            <button
              onClick={() => setActiveTab('image')}
              className={`flex items-center gap-2 px-4 md:px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === 'image'
                  ? 'bg-gray-800 text-white shadow-lg'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
              }`}
            >
              <Image className="w-4 h-4" />
              图片转提示词
            </button>
            <button
              onClick={() => setActiveTab('text')}
              className={`flex items-center gap-2 px-4 md:px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === 'text'
                  ? 'bg-gray-800 text-white shadow-lg'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
              }`}
            >
              <TypeIcon className="w-4 h-4" />
              文本扩写
            </button>
            <button
              onClick={() => setActiveTab('lora')}
              className={`flex items-center gap-2 px-4 md:px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                activeTab === 'lora'
                  ? 'bg-indigo-900/40 text-indigo-200 shadow-lg border border-indigo-500/30'
                  : 'text-indigo-400 hover:text-indigo-300 hover:bg-indigo-900/20'
              }`}
            >
              <Paintbrush className="w-4 h-4" />
              LoRA 风格化
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Left Column: Input */}
          <div className="lg:col-span-5 space-y-6">
            
            <ModelSelector selectedModel={selectedModel} onSelect={setSelectedModel} />

            <div className="bg-gray-900/30 rounded-2xl border border-gray-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">
                  {activeTab === 'image' && '上传参考图'}
                  {activeTab === 'text' && '输入基础概念'}
                  {activeTab === 'lora' && 'LoRA 风格定制'}
                </h2>
                {(selectedImage || inputText || styleReference) && (
                  <button onClick={handleClear} className="text-xs text-gray-500 hover:text-red-400 flex items-center gap-1 transition-colors">
                    <RefreshCcw className="w-3 h-3" /> 重置
                  </button>
                )}
              </div>

              {activeTab === 'image' && (
                <div className="space-y-4">
                  <div 
                    className={`relative group border-2 border-dashed rounded-xl transition-all duration-300 min-h-[280px] flex flex-col items-center justify-center overflow-hidden
                    ${selectedImage ? 'border-indigo-500/50 bg-gray-900' : 'border-gray-700 bg-gray-800/20 hover:border-gray-600 hover:bg-gray-800/40'}`}
                  >
                    {selectedImage ? (
                      <img 
                        src={selectedImage} 
                        alt="Preview" 
                        className="w-full h-full object-contain absolute inset-0 p-2" 
                      />
                    ) : (
                      <div className="text-center p-6">
                        <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                          <Upload className="w-8 h-8 text-gray-400 group-hover:text-indigo-400 transition-colors" />
                        </div>
                        <p className="text-gray-300 font-medium mb-1">点击或拖拽上传图片</p>
                        <p className="text-sm text-gray-500">支持 JPG, PNG, WEBP</p>
                      </div>
                    )}
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/png, image/jpeg, image/webp"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {activeTab === 'text' && (
                <div className="relative">
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="简单描述你的想法 (例如：'赛博朋克风格的流浪猫')..."
                    className="w-full h-[280px] bg-gray-800/50 border border-gray-700 rounded-xl p-4 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-all resize-none"
                  />
                  <div className="absolute bottom-4 right-4 text-xs text-gray-500">
                    {inputText.length} 字
                  </div>
                </div>
              )}

              {activeTab === 'lora' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-2 uppercase">1. 参考风格范例 (Template)</label>
                    <textarea
                      value={styleReference}
                      onChange={(e) => setStyleReference(e.target.value)}
                      placeholder="粘贴一段包含你必须保留的LoRA特征词的完整提示词 (例如：'一只白色的卡通拟人小兔子，黑色描线，圆圆的眼睛...')"
                      className="w-full h-[140px] bg-gray-800/50 border border-gray-700 rounded-xl p-3 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-all resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-2 uppercase">2. 新画面描述 (New Content)</label>
                    <textarea
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder="输入想要生成的新画面 (例如：'一只拟人化的老虎')"
                      className="w-full h-[100px] bg-gray-800/50 border border-gray-700 rounded-xl p-3 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-all resize-none"
                    />
                  </div>
                </div>
              )}

              <button
                onClick={handleGenerate}
                disabled={isGenerateDisabled()}
                className={`w-full mt-6 py-4 rounded-xl font-bold text-base flex items-center justify-center gap-2 transition-all duration-300
                  ${isGenerateDisabled()
                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-900/30 hover:shadow-indigo-900/50 transform hover:-translate-y-0.5'
                  }`}
              >
                {isLoading ? (
                  <>
                    <RefreshCcw className="w-5 h-5 animate-spin" />
                    正在生成...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5" />
                    生成提示词
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Center Arrow (Desktop only) */}
          <div className="hidden lg:flex lg:col-span-1 items-center justify-center">
            <div className={`p-3 rounded-full ${result.english ? 'bg-indigo-500/20 text-indigo-400' : 'bg-gray-800 text-gray-600'}`}>
              <ArrowRight className="w-6 h-6" />
            </div>
          </div>

          {/* Right Column: Output */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-lg font-semibold text-white">生成结果</h2>
              <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">可编辑</span>
            </div>
            
            {(result.english || result.chinese) && (
              <div className="bg-indigo-900/10 border border-indigo-500/20 rounded-xl p-2 pl-3 flex gap-2 items-center focus-within:ring-1 focus-within:ring-indigo-500/50 focus-within:bg-indigo-900/20 transition-all">
                <Sparkles className="text-indigo-400 w-4 h-4 flex-shrink-0" />
                <input 
                  type="text" 
                  value={editInstruction}
                  onChange={(e) => setEditInstruction(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAIEdit()}
                  disabled={isEditing}
                  placeholder="AI 智能修改：例如 '将背景改为海滩' 或 '把裙子改成蓝色'..."
                  className="flex-1 bg-transparent border-none outline-none text-sm text-gray-200 placeholder-gray-500"
                />
                <button 
                  onClick={handleAIEdit}
                  disabled={!editInstruction.trim() || isEditing}
                  className={`p-2 rounded-lg transition-colors flex-shrink-0 ${
                    !editInstruction.trim() || isEditing 
                      ? 'text-gray-600 cursor-not-allowed' 
                      : 'bg-indigo-600 text-white hover:bg-indigo-500'
                  }`}
                >
                  {isEditing ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
              </div>
            )}
            
            <div className="grid gap-4 h-full">
               <PromptDisplay
                 title="英文提示词 (主 Prompt)"
                 content={result.english}
                 isEnglish={true}
                 onUpdate={(val) => setResult(prev => ({ ...prev, english: val }))}
                 onTranslate={() => handleSyncTranslate('english')}
                 isTranslating={translatingTarget === 'chinese'}
               />
               <PromptDisplay
                 title="中文提示词 (参考)"
                 content={result.chinese}
                 isEnglish={false}
                 onUpdate={(val) => setResult(prev => ({ ...prev, chinese: val }))}
                 onTranslate={() => handleSyncTranslate('chinese')}
                 isTranslating={translatingTarget === 'english'}
               />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
