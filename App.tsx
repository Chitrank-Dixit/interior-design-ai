import React, { useState, useCallback } from 'react';
import { FileUpload } from './components/FileUpload';
import { CompareSlider } from './components/CompareSlider';
import { ChatInterface } from './components/ChatInterface';
import { StyleSelector } from './components/StyleSelector';
import { AppState, ChatMessage, DesignStyle } from './types';
import { editImage, chatWithRoom } from './services/gemini';
import { LoadingSpinner, SparklesIcon, UploadIcon } from './components/Icons';

const App = () => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [currentImage, setCurrentImage] = useState<string | null>(null); // The image currently displayed (could be original or generated)
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Handle File Selection
  const handleFileSelect = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setOriginalImage(base64);
      setCurrentImage(base64);
      setState(AppState.UPLOADING); // Transition state
      
      // Simulate a short analysis or just ready state
      setTimeout(() => setState(AppState.EDITING), 500);
      
      // Reset chat
      setMessages([{
        role: 'model',
        text: "I've loaded your room! Select a style above or ask me to make specific changes.",
        timestamp: Date.now()
      }]);
    };
    reader.readAsDataURL(file);
  };

  // Handle Design Generation (Edit Image)
  const handleGenerateDesign = async (prompt: string) => {
    if (!originalImage) return;

    setIsProcessing(true);
    setError(null);
    
    // Add user action to chat log if it's not there
    // (We'll let the ChatInterface handle adding the user message for text inputs, 
    // but for style clicks we add it manually)
    
    try {
      // Always edit based on the ORIGINAL image to maintain structure, 
      // or current image if iterative. For "Redesign this room", original is usually better.
      // For "Make the rug blue", the current image might be better if we want to stack edits, 
      // but stacking edits degrades quality fast. 
      // Hybrid approach: We'll try to use the original for styles, and maybe current for tweaks?
      // Let's stick to ORIGINAL for higher quality "re-imaginations".
      
      const resultImage = await editImage(originalImage, prompt);
      
      setCurrentImage(resultImage);
      
      setMessages(prev => [...prev, {
        role: 'model',
        text: `Here is the updated design based on: "${prompt}". Use the slider to compare.`,
        timestamp: Date.now()
      }]);
      
    } catch (err: any) {
        console.error(err);
        setError("Failed to generate design. Please try again.");
        setMessages(prev => [...prev, {
            role: 'model',
            text: err.message || "I encountered an error while generating the image. Please try a different prompt.",
            timestamp: Date.now()
        }]);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle Chat (Text Response)
  const handleChat = async (text: string) => {
    if (!currentImage) return;
    
    setIsProcessing(true);
    // User message is already added by the handleMessage wrapper below ideally, 
    // but here we just need to call the service.
    
    try {
      const response = await chatWithRoom(messages, currentImage, text);
      
      setMessages(prev => [...prev, {
        role: 'model',
        text: response.text,
        groundingLinks: response.links,
        timestamp: Date.now()
      }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        role: 'model',
        text: "I'm having trouble connecting to the design server right now.",
        timestamp: Date.now()
      }]);
    } finally {
        setIsProcessing(false);
    }
  };

  // Unified Message Handler from Chat Interface
  const handleMessage = (text: string, mode: 'chat' | 'design') => {
    // Add user message immediately
    setMessages(prev => [...prev, {
      role: 'user',
      text: text,
      timestamp: Date.now()
    }]);

    if (mode === 'design') {
      handleGenerateDesign(text);
    } else {
      handleChat(text);
    }
  };

  const handleStyleSelect = (style: DesignStyle) => {
    setMessages(prev => [...prev, {
      role: 'user',
      text: `Apply ${style.name} style.`,
      timestamp: Date.now()
    }]);
    handleGenerateDesign(style.prompt);
  };

  const handleReset = () => {
      setOriginalImage(null);
      setCurrentImage(null);
      setMessages([]);
      setState(AppState.IDLE);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-purple-600 p-2 rounded-lg">
              <SparklesIcon className="text-white w-6 h-6" />
            </div>
            <div>
                <h1 className="text-xl font-serif font-bold text-gray-900 tracking-tight">Lumina Design AI</h1>
                <p className="text-xs text-gray-500 font-sans">Interior Consultant</p>
            </div>
          </div>
          {state !== AppState.IDLE && (
             <button onClick={handleReset} className="text-sm text-gray-500 hover:text-red-500 font-medium transition-colors">
                Start Over
             </button>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 lg:p-6 flex flex-col gap-6">
        
        {state === AppState.IDLE && (
            <div className="flex-1 flex flex-col items-center justify-center max-w-2xl mx-auto w-full animate-fade-in">
                <div className="text-center mb-10">
                    <h2 className="text-4xl lg:text-5xl font-serif font-bold text-gray-900 mb-4">
                        Reimagine your space.
                    </h2>
                    <p className="text-lg text-gray-600">
                        Upload a photo of your room and let our AI design consultant transform it instantly.
                    </p>
                </div>
                <FileUpload onFileSelect={handleFileSelect} />
                
                <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center w-full">
                    <div className="p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                        <div className="text-2xl mb-2">📸</div>
                        <h3 className="font-semibold text-gray-800">Upload Photo</h3>
                        <p className="text-sm text-gray-500">Take a picture of your room</p>
                    </div>
                    <div className="p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                         <div className="text-2xl mb-2">🎨</div>
                        <h3 className="font-semibold text-gray-800">Choose Style</h3>
                        <p className="text-sm text-gray-500">Select from curated themes</p>
                    </div>
                    <div className="p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                         <div className="text-2xl mb-2">💬</div>
                        <h3 className="font-semibold text-gray-800">Chat & Refine</h3>
                        <p className="text-sm text-gray-500">Ask questions & get links</p>
                    </div>
                </div>
            </div>
        )}

        {state === AppState.EDITING && originalImage && currentImage && (
            <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)]">
                
                {/* Left Column: Visualizer */}
                <div className="flex-1 flex flex-col min-h-0 gap-4">
                    
                    {/* Image Area */}
                    <div className="relative flex-1 bg-gray-200 rounded-2xl overflow-hidden shadow-md border border-gray-200 group">
                        {originalImage === currentImage ? (
                             <img src={currentImage} alt="Room" className="w-full h-full object-cover" />
                        ) : (
                             <CompareSlider originalImage={originalImage} generatedImage={currentImage} />
                        )}
                        
                        {/* Loading Overlay for Image */}
                        {isProcessing && (
                            <div className="absolute inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-10">
                                <div className="bg-white px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3">
                                    <LoadingSpinner className="text-purple-600 w-6 h-6" />
                                    <span className="font-medium text-gray-800">Designing...</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Style Selector */}
                    <div className="flex-shrink-0">
                        <div className="mb-2 px-1 flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">Quick Styles</h3>
                        </div>
                        <StyleSelector onSelectStyle={handleStyleSelect} isLoading={isProcessing} />
                    </div>
                </div>

                {/* Right Column: Chat */}
                <div className="h-[400px] lg:h-auto lg:w-[400px] flex-shrink-0">
                    <ChatInterface 
                        messages={messages} 
                        onSendMessage={handleMessage} 
                        isTyping={isProcessing}
                    />
                </div>

            </div>
        )}

      </main>
    </div>
  );
};

export default App;