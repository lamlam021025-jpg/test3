import React, { useState, useEffect } from "react";
import { TravelFormData, GeneratedPlan, ViewState, GroundingChunk } from "./types";
import { generateTravelPlan } from "./services/geminiService";
import { PlanDisplay } from "./components/PlanDisplay";
import { PlaneIcon, MapPinIcon, CalendarIcon, DollarSignIcon, HeartIcon, LoaderIcon, HistoryIcon } from "./components/Icons";

// Helper to ensure TypeScript handles imports correctly if users didn't npm install these specific UI libs,
// but we built SVG icons in components/Icons.tsx so no external deps needed for icons.
// We do need `react-markdown` and `jspdf` installed.

export default function App() {
  const [viewState, setViewState] = useState<ViewState>(ViewState.FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Current Plan State
  const [currentPlan, setCurrentPlan] = useState<GeneratedPlan | null>(null);

  // Form State
  const [formData, setFormData] = useState<TravelFormData>({
    destination: "",
    days: "3",
    interests: "",
    budget: "",
    lang: "zh",
  });

  // History State
  const [history, setHistory] = useState<GeneratedPlan[]>([]);
  const [showHistorySidebar, setShowHistorySidebar] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("wanderlust_history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerate = async () => {
    if (!formData.destination) {
        setError("Please enter a destination.");
        return;
    }
    
    setLoading(true);
    setError(null);

    try {
      const { text, groundingChunks } = await generateTravelPlan(formData);
      
      const newPlan: GeneratedPlan = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        formData: { ...formData },
        rawText: text,
        groundingChunks
      };

      setCurrentPlan(newPlan);
      setViewState(ViewState.RESULT);
      
      // Save to history
      const updatedHistory = [newPlan, ...history].slice(0, 10); // Keep last 10
      setHistory(updatedHistory);
      localStorage.setItem("wanderlust_history", JSON.stringify(updatedHistory));

    } catch (err) {
      setError("Failed to generate plan. Please try again. Make sure your API Key is valid.");
    } finally {
      setLoading(false);
    }
  };

  const loadFromHistory = (plan: GeneratedPlan) => {
    setCurrentPlan(plan);
    setViewState(ViewState.RESULT);
    setShowHistorySidebar(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans selection:bg-primary/20">
      
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setViewState(ViewState.FORM)}>
            <div className="bg-primary p-1.5 rounded-lg">
                <PlaneIcon className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900">
              Wanderlust<span className="text-primary">AI</span>
            </h1>
          </div>
          
          <button 
            onClick={() => setShowHistorySidebar(!showHistorySidebar)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors relative"
            title="History"
          >
            <HistoryIcon className="w-6 h-6 text-gray-600" />
            {history.length > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-accent rounded-full border-2 border-white"></span>
            )}
          </button>
        </div>
      </header>

      {/* History Sidebar Overlay */}
      {showHistorySidebar && (
        <div className="fixed inset-0 z-50 flex justify-end">
            <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setShowHistorySidebar(false)}></div>
            <div className="relative w-80 bg-white h-full shadow-2xl p-6 overflow-y-auto animate-in slide-in-from-right duration-200">
                <h2 className="text-xl font-bold mb-4">Saved Trips</h2>
                {history.length === 0 ? (
                    <p className="text-gray-500">No history yet.</p>
                ) : (
                    <div className="space-y-3">
                        {history.map(plan => (
                            <div key={plan.id} onClick={() => loadFromHistory(plan)} className="p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-all border-l-4 border-l-transparent hover:border-l-primary group">
                                <h3 className="font-semibold text-gray-800 group-hover:text-primary">{plan.formData.destination}</h3>
                                <p className="text-xs text-gray-500 mt-1">{new Date(plan.timestamp).toLocaleDateString()} • {plan.formData.days} Days</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        
        {viewState === ViewState.FORM && (
          <div className="max-w-2xl mx-auto animate-fade-in-up">
            <div className="text-center mb-10">
              <h2 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">Plan your dream trip in seconds.</h2>
              <p className="text-lg text-gray-600">Powered by Gemini AI with real-time Google Maps integration.</p>
            </div>

            <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100 relative overflow-hidden">
              {/* Decorative background blob */}
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>

              <div className="space-y-6 relative z-10">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Destination</label>
                  <div className="relative">
                    <MapPinIcon className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                    <input 
                      type="text" 
                      name="destination"
                      value={formData.destination}
                      onChange={handleInputChange}
                      placeholder="e.g., Kyoto, Japan" 
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Duration (Days)</label>
                    <div className="relative">
                        <CalendarIcon className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                        <input 
                          type="number" 
                          name="days"
                          value={formData.days}
                          onChange={handleInputChange}
                          min="1"
                          max="30"
                          className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
                        />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Budget</label>
                    <div className="relative">
                        <DollarSignIcon className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                        <input 
                          type="text" 
                          name="budget"
                          value={formData.budget}
                          onChange={handleInputChange}
                          placeholder="e.g. 2000 USD" 
                          className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
                        />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Interests & Style</label>
                  <div className="relative">
                    <HeartIcon className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                    <textarea 
                      name="interests"
                      value={formData.interests}
                      onChange={handleInputChange}
                      rows={2}
                      placeholder="e.g., Foodie, History, Relaxing, Hiking..." 
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none resize-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Language</label>
                  <select 
                    name="lang"
                    value={formData.lang}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none appearance-none"
                  >
                    <option value="zh">Traditional Chinese</option>
                    <option value="en">English</option>
                    <option value="ja">Japanese</option>
                  </select>
                </div>

                {error && (
                    <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                <button 
                  onClick={handleGenerate} 
                  disabled={loading}
                  className="w-full bg-primary hover:bg-secondary text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <LoaderIcon className="animate-spin w-5 h-5 mr-2" />
                      Designing your trip...
                    </>
                  ) : (
                    "Generate Itinerary"
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {viewState === ViewState.RESULT && currentPlan && (
          <PlanDisplay 
            plan={currentPlan} 
            onBack={() => setViewState(ViewState.FORM)} 
          />
        )}
      </main>
    </div>
  );
}