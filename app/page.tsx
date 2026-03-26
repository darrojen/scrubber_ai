
'use client';

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  Sparkles,
  Send,
  Loader2,
  Book,
  Brain,
  CheckCircle2,
  AlertCircle,
  Zap,
} from "lucide-react";

type LoadingStage = "initializing" | "reading" | "analyzing" | "summarizing" | "complete";

type Breakdown = {
  highlight: string;
  explanation: string;
};

function formatText(text: string): string {
  if (!text) return "";

  return text
    .replace(/\*(.*?)\*/g, "<strong>$1</strong>")
    .replace(/\n/g, "<br/>");
}

export default function Home() {
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [summary, setSummary] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [summarizing, setSummarizing] = useState(false);
  const [loadingStage, setLoadingStage] = useState<LoadingStage>("initializing");
  const [breakdowns, setBreakdowns] = useState<Breakdown[]>([]);

  const summaryRef = useRef<HTMLDivElement>(null);
  const [showExplainBtn, setShowExplainBtn] = useState(false);
  const [explainPosition, setExplainPosition] = useState({ x: 0, y: 0 });
  const [selectedText, setSelectedText] = useState("");

  // Loading stages configuration (no more 'any')
  const loadingStages: Array<{
    stage: LoadingStage;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { stage: "initializing", label: "Initializing AI...", icon: Zap },
    { stage: "reading", label: "Reading document...", icon: FileText },
    { stage: "analyzing", label: "Analyzing content...", icon: Brain },
    { stage: "summarizing", label: "Creating summary...", icon: Sparkles },
    { stage: "complete", label: "Complete!", icon: CheckCircle2 },
  ];

  // Loading stage progression
  useEffect(() => {
    if (!summarizing) return;

    const stages: LoadingStage[] = ["initializing", "reading", "analyzing", "summarizing"];
    let currentIndex = 0;

    const interval = setInterval(() => {
      if (currentIndex < stages.length) {
        setLoadingStage(stages[currentIndex]);
        currentIndex++;
      } else {
        clearInterval(interval);
      }
    }, 800);

    return () => clearInterval(interval);
  }, [summarizing]);

  // Text selection handler
  useEffect(() => {
    const handleSelection = () => {
      const selection = window.getSelection();
      if (!selection || selection.toString().trim().length < 3 || !summaryRef.current) {
        setShowExplainBtn(false);
        return;
      }

      const text = selection.toString().trim();
      if (summaryRef.current.contains(selection.anchorNode as Node)) {
        setSelectedText(text);

        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        const containerRect = summaryRef.current.getBoundingClientRect();

        setExplainPosition({
          x: rect.left - containerRect.left + rect.width / 2 - 80,
          y: rect.top - containerRect.top - 60,
        });
        setShowExplainBtn(true);
      }
    };

    document.addEventListener("mouseup", handleSelection);
    return () => document.removeEventListener("mouseup", handleSelection);
  }, [summary]);

  async function sendMessage() {
    const userMessage = message.trim();
    if (!userMessage) return;

    setLoading(true);
    setReply("");
    setMessage("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });

      const data = await res.json();
      setReply(data.error ? `Error: ${data.error}` : (data.reply || ""));
    } catch (err) {
      setReply("Network error — please check your connection.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function summarizeFile() {
    if (!file) return;

    setSummarizing(true);
    setSummary("");
    setBreakdowns([]);
    setLoadingStage("initializing");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("action", "summarize");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setLoadingStage("complete");

      setTimeout(() => {
        setSummary(data.error ? `Error: ${data.error}` : (data.summary || data.reply || ""));
        setSummarizing(false);
      }, 500);
    } catch (err: unknown) {
      console.error(err);
      const errorMsg = err instanceof Error ? err.message : "Unknown error";
      setSummary("Failed to process file: " + errorMsg);
      setSummarizing(false);
    }
  }

  async function explainHighlight() {
    if (!selectedText || !summary) return;

    setShowExplainBtn(false);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Explain or break down this part in simple, student-friendly terms:\n\n"${selectedText}"\n\nFull context from the document:\n${summary.substring(0, 2000)}`,
          isBreakdown: true,
        }),
      });

      const data = await res.json();
      const explanation = data.error ? `Error: ${data.error}` : (data.reply || "");

      setBreakdowns((prev) => [...prev, { highlight: selectedText, explanation }]);
    } catch (err) {
      console.error(err);
      alert("Failed to get breakdown. Please check console.");
    } finally {
      setLoading(false);
      setSelectedText("");
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    if (selectedFile) {
      setFile(selectedFile);
      setFileName(selectedFile.name);
      setSummary("");
      setBreakdowns([]);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-950 dark:via-black dark:to-gray-950">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-100 to-purple-100 dark:from-indigo-950 dark:to-purple-950 border border-indigo-200 dark:border-indigo-800 rounded-full mb-4">
            <Brain className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span className="text-sm font-medium text-indigo-900 dark:text-indigo-300">AI Study Assistant</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4">
            Learn <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Smarter</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Upload materials → Get AI summaries → Highlight → Instant explanations
          </p>
        </motion.div>

        {/* File Upload Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-300" />
            <div className="relative bg-white dark:bg-gray-900 rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-700 p-8">
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-950 dark:to-purple-950 rounded-full">
                  <Upload className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                </div>

                <div className="text-center">
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <span className="text-lg font-semibold text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                      Choose a file
                    </span>
                    <input
                      id="file-upload"
                      type="file"
                      onChange={handleFileChange}
                      accept=".pdf,.txt,.png,.jpg,.jpeg,.doc,.docx"
                      className="hidden"
                    />
                  </label>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    PDF, TXT, DOC, DOCX, or Image
                  </p>
                </div>

                <AnimatePresence>
                  {fileName && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="flex items-center gap-3 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg"
                    >
                      <FileText className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      <span className="font-medium text-gray-900 dark:text-white">{fileName}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={summarizeFile}
                  disabled={!file || summarizing}
                  className={`px-8 py-3 rounded-xl font-semibold text-white shadow-lg transition-all flex items-center gap-2 ${
                    !file || summarizing
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                  }`}
                >
                  {summarizing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Book className="w-5 h-5" />
                      Summarize Material
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Loading Progress */}
        <AnimatePresence>
          {summarizing && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8 overflow-hidden"
            >
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
                <div className="space-y-4">
                  {loadingStages.map((stage, index) => {
                    const Icon = stage.icon;
                    const isActive = stage.stage === loadingStage;
                    const isPast = loadingStages.findIndex((s) => s.stage === loadingStage) > index;

                    return (
                      <motion.div
                        key={stage.stage}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center gap-4"
                      >
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                            isPast
                              ? "bg-green-100 dark:bg-green-950 text-green-600 dark:text-green-400"
                              : isActive
                              ? "bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400"
                              : "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600"
                          }`}
                        >
                          <Icon className={`w-5 h-5 ${isActive ? "animate-pulse" : ""}`} />
                        </div>
                        <div className="flex-1">
                          <p
                            className={`font-medium ${
                              isPast || isActive
                                ? "text-gray-900 dark:text-white"
                                : "text-gray-400 dark:text-gray-600"
                            }`}
                          >
                            {stage.label}
                          </p>
                        </div>
                        {isPast && <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />}
                      </motion.div>
                    );
                  })}
                </div>

                <div className="mt-4 h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-indigo-600 to-purple-600"
                    initial={{ width: "0%" }}
                    animate={{
                      width: `${((loadingStages.findIndex((s) => s.stage === loadingStage) + 1) / loadingStages.length) * 100}%`,
                    }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Chat & Summary */}
          <div className="lg:col-span-2 space-y-6">
            {/* Chat Input */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4 shadow-lg"
            >
              <div className="flex gap-3">
                <input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask anything about the material..."
                  onKeyDown={(e) => e.key === "Enter" && !loading && sendMessage()}
                  disabled={loading}
                  className="flex-1 px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white transition-all"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={sendMessage}
                  disabled={loading || !message.trim()}
                  className={`px-6 py-3 rounded-xl font-semibold text-white shadow-lg transition-all flex items-center gap-2 ${
                    loading || !message.trim()
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                  }`}
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </motion.button>
              </div>
            </motion.div>

            {/* AI Reply with bold support */}
            <AnimatePresence>
              {reply && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/50 dark:to-purple-950/50 rounded-2xl border border-indigo-200 dark:border-indigo-800 p-6"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
                      <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-indigo-900 dark:text-indigo-300 mb-2">AI Assistant</p>
                      <div
                        className="text-gray-700 dark:text-gray-300 leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: formatText(reply) }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* AI Summary with bold support */}
            <AnimatePresence>
              {summary && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  ref={summaryRef}
                  className="relative bg-gradient-to-br from-gray-900 to-black dark:from-gray-950 dark:to-black rounded-2xl border border-gray-800 p-8 shadow-2xl"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-indigo-600 rounded-lg">
                      <Book className="w-6 h-6 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">AI Summary</h2>
                  </div>

                  <div
                    className="text-gray-300 leading-relaxed text-lg select-text"
                    dangerouslySetInnerHTML={{ __html: formatText(summary) }}
                  />

                  {/* Floating Explain Button */}
                  <AnimatePresence>
                    {showExplainBtn && (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        onClick={explainHighlight}
                        style={{
                          position: "absolute",
                          left: explainPosition.x,
                          top: explainPosition.y,
                        }}
                        className="px-5 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-semibold shadow-2xl hover:from-green-600 hover:to-emerald-600 transition-all flex items-center gap-2 z-50"
                      >
                        <Brain className="w-4 h-4" />
                        Explain This
                      </motion.button>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column - Breakdowns */}
          <div className="space-y-4">
            <div className="sticky top-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Brain className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                Breakdowns
              </h2>

              {breakdowns.length === 0 ? (
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 text-center">
                  <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                    <AlertCircle className="w-8 h-8 text-gray-400 dark:text-gray-600" />
                  </div>
                  <p className="text-gray-600 dark:text-gray-400">
                    Highlight any text in the summary and click{" "}
                    <strong className="text-green-600 dark:text-green-400">&quote;Explain This&quote;</strong> to get instant breakdowns
                  </p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto pr-2">
                  <AnimatePresence>
                    {breakdowns.map((item, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-gradient-to-br from-gray-900 to-black dark:from-gray-950 dark:to-black rounded-2xl border border-l-4 border-gray-800 border-l-green-500 p-6 shadow-xl"
                      >
                        <div className="mb-4">
                          <p className="text-sm font-semibold text-green-400 mb-2">Highlighted:</p>
                          <div className="bg-gray-800/50 px-4 py-3 rounded-lg">
                            <p className="text-gray-300 italic">&quote;{item.highlight}&quote;</p>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-indigo-400 mb-2">Explanation:</p>
                          <p className="text-gray-300 leading-relaxed">{item.explanation}</p>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}