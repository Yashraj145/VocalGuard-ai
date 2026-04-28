import React, { useState } from 'react';
import { FileJson, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';

interface FairnessCertificateProps {
  certificate: Record<string, any>;
}

const FairnessCertificate: React.FC<FairnessCertificateProps> = ({ certificate }) => {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const jsonString = JSON.stringify(certificate, null, 2);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-surface border border-gray-800 rounded-3xl p-6 shadow-xl">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
            <FileJson className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="text-left">
            <h3 className="font-bold text-white text-lg">Fairness Certificate</h3>
            <p className="text-xs text-gray-400 mt-0.5">Machine-readable compliance artifact</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-400">
            JSON
          </span>
          {expanded ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
        </div>
      </button>

      {expanded && (
        <div className="mt-5 animate-fade-in">
          <div className="relative">
            <button
              onClick={handleCopy}
              className="absolute top-3 right-3 flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 transition-colors z-10"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
            <pre className="bg-black/50 rounded-2xl p-4 text-xs text-gray-300 overflow-x-auto max-h-96 font-mono leading-relaxed border border-gray-800">
              {jsonString}
            </pre>
          </div>
          <p className="text-xs text-gray-500 mt-3 text-center">
            In a regulated healthcare environment, this is what compliance evidence looks like.
          </p>
        </div>
      )}
    </div>
  );
};

export default FairnessCertificate;
