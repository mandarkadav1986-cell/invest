

import React, { useState, useCallback, useRef } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { analyzeScanImage, ScanType } from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import ReportDisplay from './components/ReportDisplay';
import ChatInterface from './components/ChatInterface';
import Spinner from './components/Spinner';
import InstallPwaPrompt from './components/InstallPwaPrompt';
import { EyeIcon, ExportIcon, ChatIcon } from './components/icons';

const SCAN_TYPES: { id: ScanType; label: string }[] = [
  { id: 'OCT', label: 'OCT' },
  { id: 'Orbscan', label: 'Orbscan' },
  { id: 'Pentacam', label: 'Pentacam' },
  { id: 'ONH', label: 'ONH Scan' },
  { id: 'Visual Field', label: 'Visual Field' },
];

// Initialize the Google AI client
const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}
const ai = new GoogleGenAI({ apiKey: API_KEY });

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [report, setReport] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [scanType, setScanType] = useState<ScanType>('OCT');
  const reportContainerRef = useRef<HTMLDivElement>(null);

  // State for chat functionality
  const [chat, setChat] = useState<Chat | null>(null);
  type ChatMessage = { role: 'user' | 'model'; parts: [{ text: string }] };
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const [isChatVisible, setIsChatVisible] = useState<boolean>(false);

  const handleImageUpload = (file: File) => {
    setImageFile(file);
    setReport(null);
    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzeClick = useCallback(async () => {
    if (!imagePreviewUrl) {
      setError('Please upload an image first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setReport(null);
    setIsChatVisible(false);
    setChat(null);
    setChatHistory([]);

    try {
      const base64Data = imagePreviewUrl.split(',')[1];
      if (!base64Data) {
        throw new Error('Could not extract base64 data from the image.');
      }

      const generatedReport = await analyzeScanImage(ai, base64Data, imageFile?.type || 'image/jpeg', scanType);
      setReport(generatedReport);

      // Initialize a new chat session with the report as context
      const newChat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: `You are an expert ophthalmology AI assistant. A diagnostic report is provided. Your task is to answer questions based ONLY on the information contained within this report. Do not invent information or provide external medical advice. The report is as follows:\n\n${generatedReport}`
        }
      });
      setChat(newChat);

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during analysis.');
    } finally {
      setIsLoading(false);
    }
  }, [imagePreviewUrl, imageFile, scanType]);

  const handleReset = () => {
    setImageFile(null);
    setImagePreviewUrl(null);
    setReport(null);
    setError(null);
    setIsLoading(false);
    setChat(null);
    setChatHistory([]);
    setIsChatVisible(false);
  };
  
  const handleSendMessage = async (message: string) => {
    if (!chat) return;

    const userMessage: ChatMessage = { role: 'user', parts: [{ text: message }] };
    setChatHistory(prev => [...prev, userMessage]);
    setIsChatLoading(true);

    try {
      const response = await chat.sendMessage({ message });
      const modelMessage: ChatMessage = { role: 'model', parts: [{ text: response.text }] };
      setChatHistory(prev => [...prev, modelMessage]);
    } catch (err) {
      console.error("Chat error:", err);
      const errorMessage: ChatMessage = { role: 'model', parts: [{ text: 'Sorry, I encountered an error. Please try again.' }] };
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleExportPdf = useCallback(async () => {
    if (!reportContainerRef.current || !report) return;

    setIsExporting(true);
    try {
      const { default: jsPDF } = await import('jspdf');
      const { default: html2canvas } = await import('html2canvas');

      const canvas = await html2canvas(reportContainerRef.current, {
        scale: 2,
        backgroundColor: '#1f2937', // bg-gray-800
        useCORS: true,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const ratio = canvasWidth / pdfWidth;
      const imgHeight = canvasHeight / ratio;
      
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
      heightLeft -= pdfHeight;

      while (heightLeft > 0) {
        position -= pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
        heightLeft -= pdfHeight;
      }
      
      pdf.save(`${scanType}-Report-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error('Failed to export PDF:', err);
      setError('An error occurred while exporting the PDF.');
    } finally {
      setIsExporting(false);
    }
  }, [report, scanType]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <header className="bg-gray-800/50 backdrop-blur-sm shadow-lg p-4 sticky top-0 z-10">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <EyeIcon className="h-8 w-8 text-cyan-400" />
            <h1 className="text-xl md:text-2xl font-bold text-white">
              AI Ophthalmology Scan Analyzer
            </h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="flex flex-col space-y-4">
            <h2 className="text-2xl font-semibold text-cyan-300">1. Select Scan Type & Upload</h2>
             <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                <p className="text-sm font-medium text-gray-400 mb-3">Choose the type of scan you are uploading:</p>
                <div className="flex flex-wrap gap-2">
                {SCAN_TYPES.map((type) => (
                    <button
                    key={type.id}
                    onClick={() => {
                        setScanType(type.id);
                        handleReset();
                    }}
                    className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-opacity-75 ${
                        scanType === type.id
                        ? 'bg-cyan-600 text-white shadow-lg'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                    >
                    {type.label}
                    </button>
                ))}
                </div>
            </div>
            <ImageUploader
              onImageUpload={handleImageUpload}
              imagePreviewUrl={imagePreviewUrl}
              onAnalyze={handleAnalyzeClick}
              isAnalyzing={isLoading}
              onReset={handleReset}
            />
          </div>

          <div className="flex flex-col space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold text-cyan-300">2. AI-Generated Report</h2>
              {report && !isLoading && (
                  <button
                    onClick={handleExportPdf}
                    disabled={isExporting}
                    className="px-4 py-2 bg-gray-600 text-white font-semibold rounded-md hover:bg-gray-500 disabled:bg-gray-700 disabled:cursor-not-allowed flex items-center space-x-2 transition-transform transform hover:scale-105"
                  >
                    <ExportIcon className="h-5 w-5" />
                    <span>{isExporting ? 'Exporting...' : 'Export PDF'}</span>
                  </button>
              )}
            </div>
            <div className="bg-gray-800 rounded-lg p-6 flex flex-col justify-center border border-gray-700">
              {isLoading && (
                <div className="flex flex-col items-center justify-center text-center min-h-[400px]">
                  <Spinner />
                  <p className="mt-4 text-lg font-medium text-gray-300">Analyzing scan...</p>
                  <p className="text-sm text-gray-400">This may take a moment. Please wait.</p>
                </div>
              )}
              {error && (
                <div className="text-center text-red-400 bg-red-900/50 p-4 rounded-md min-h-[400px]">
                  <h3 className="font-bold">Analysis Failed</h3>
                  <p>{error}</p>
                </div>
              )}
              {report && !isLoading && (
                  <div ref={reportContainerRef}>
                    <ReportDisplay report={report} />
                  </div>
              )}
              {!isLoading && !report && !error && (
                <div className="text-center text-gray-500 min-h-[400px] flex items-center justify-center">
                   <p>The diagnostic report for your <strong className="font-semibold text-gray-400">{SCAN_TYPES.find(s => s.id === scanType)?.label}</strong> scan will appear here.</p>
                </div>
              )}
            </div>

            {report && !isLoading && !isChatVisible && (
              <div className="mt-4 text-center">
                <button
                  onClick={() => setIsChatVisible(true)}
                  className="px-6 py-2 bg-gray-600 text-white font-semibold rounded-md hover:bg-gray-500 flex items-center space-x-2 mx-auto transition-transform transform hover:scale-105"
                >
                  <ChatIcon className="h-5 w-5" />
                  <span>Discuss with Report</span>
                </button>
              </div>
            )}
            
            {isChatVisible && chat && (
              <ChatInterface 
                history={chatHistory}
                isSending={isChatLoading}
                onSendMessage={handleSendMessage}
                onClose={() => setIsChatVisible(false)}
              />
            )}
          </div>
        </div>
      </main>
       <footer className="text-center p-4 mt-8 text-gray-500 text-sm">
        <p>This tool is for informational purposes and is not a substitute for professional medical advice.</p>
      </footer>
      <InstallPwaPrompt />
    </div>
  );
};

export default App;