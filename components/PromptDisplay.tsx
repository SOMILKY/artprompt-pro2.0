import React, { useState } from 'react';
import { Copy, Check, Type, Globe, ArrowRightLeft, Loader2 } from 'lucide-react';

interface PromptDisplayProps {
  title: string;
  content: string;
  isEnglish: boolean;
  onUpdate: (newContent: string) => void;
  onTranslate: () => void;
  isTranslating: boolean;
}

export const PromptDisplay: React.FC<PromptDisplayProps> = ({ 
  title, 
  content, 
  isEnglish, 
  onUpdate,
  onTranslate,
  isTranslating 
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-900/50 rounded-xl border border-gray-700 overflow-hidden group hover:border-gray-600 transition-colors">
      <div className="flex items-center justify-between px-4 py-3 bg-gray-800/50 border-b border-gray-700">
        <div className="flex items-center gap-2">
          {isEnglish ? <Globe className="w-4 h-4 text-blue-400" /> : <Type className="w-4 h-4 text-green-400" />}
          <span className="font-medium text-gray-200 text-sm">{title}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onTranslate}
            disabled={isTranslating || !content.trim()}
            className={`
              flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium border border-transparent
              transition-all duration-200
              ${!content.trim() ? 'opacity-50 cursor-not-allowed' : 'hover:bg-indigo-500/20 hover:text-indigo-300 hover:border-indigo-500/30'}
              ${isTranslating ? 'text-indigo-400' : 'text-gray-400'}
            `}
            title={isEnglish ? "同步翻译为中文" : "同步翻译为英文"}
          >
            {isTranslating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <ArrowRightLeft className="w-3.5 h-3.5" />
            )}
            <span>{isEnglish ? '同步至中文' : '同步至英文'}</span>
          </button>
          <div className="w-px h-4 bg-gray-700 mx-1"></div>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? '已复制' : '复制'}
          </button>
        </div>
      </div>
      <div className="flex-1 p-0">
        <textarea
          value={content}
          onChange={(e) => onUpdate(e.target.value)}
          className="w-full h-full min-h-[160px] p-4 bg-transparent text-gray-300 resize-none focus:outline-none focus:bg-gray-800/30 transition-colors text-base leading-relaxed"
          placeholder={`${title} 将显示在这里...`}
        />
      </div>
    </div>
  );
};
