import React from 'react';
import ReactMarkdown from 'react-markdown';
import jsPDF from "jspdf";
import { GeneratedPlan, GroundingChunk } from '../types';
import { DownloadIcon, ArrowLeftIcon, MapPinIcon, ExternalLinkIcon } from './Icons';

interface PlanDisplayProps {
  plan: GeneratedPlan;
  onBack: () => void;
}

export const PlanDisplay: React.FC<PlanDisplayProps> = ({ plan, onBack }) => {

  const downloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    doc.setFontSize(20);
    doc.text(`Travel Plan: ${plan.formData.destination}`, 10, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on ${new Date(plan.timestamp).toLocaleDateString()}`, 10, 28);
    
    doc.setFontSize(12);
    doc.setTextColor(0);
    
    // Split text to fit page
    const splitText = doc.splitTextToSize(plan.rawText.replace(/\*\*/g, ""), pageWidth - 20);
    
    let cursorY = 40;
    
    // Basic pagination loop
    for (let i = 0; i < splitText.length; i++) {
        if (cursorY > 280) {
            doc.addPage();
            cursorY = 20;
        }
        doc.text(splitText[i], 10, cursorY);
        cursorY += 7;
    }
    
    doc.save(`itinerary-${plan.formData.destination}.pdf`);
  };

  return (
    <div className="animate-fade-in w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Main Content Column */}
      <div className="lg:col-span-2 space-y-6">
        <div className="flex items-center justify-between">
          <button 
            onClick={onBack}
            className="flex items-center text-gray-600 hover:text-primary transition-colors font-medium"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            Back to Search
          </button>
          
          <button 
            onClick={downloadPDF}
            className="flex items-center bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg shadow-sm hover:bg-gray-50 transition-all"
          >
            <DownloadIcon className="w-4 h-4 mr-2" />
            Download PDF
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{plan.formData.destination} Itinerary</h1>
          <div className="flex flex-wrap gap-2 mb-6 text-sm text-gray-500">
            <span className="bg-gray-100 px-2 py-1 rounded">{plan.formData.days} Days</span>
            <span className="bg-gray-100 px-2 py-1 rounded">{plan.formData.budget} Budget</span>
          </div>
          
          <article className="prose prose-slate max-w-none prose-headings:text-primary prose-a:text-accent">
            <ReactMarkdown>{plan.rawText}</ReactMarkdown>
          </article>
        </div>
      </div>

      {/* Sidebar: Grounding / Maps / Search Results */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 sticky top-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
             <MapPinIcon className="w-5 h-5 mr-2 text-accent" />
             Discovered Places
          </h3>
          
          {plan.groundingChunks.length === 0 ? (
            <p className="text-gray-500 italic text-sm">No specific map data found. Try refining your request.</p>
          ) : (
            <div className="space-y-4 max-h-[80vh] overflow-y-auto pr-2 custom-scrollbar">
              {plan.groundingChunks.map((chunk, index) => {
                if (chunk.maps) {
                    return (
                        <div key={index} className="border border-gray-200 rounded-xl p-4 hover:border-primary/50 transition-colors bg-gray-50/50">
                            <h4 className="font-semibold text-gray-800">{chunk.maps.title}</h4>
                            <div className="text-xs text-gray-500 mb-2 mt-1">{chunk.maps.source}</div>
                            {chunk.maps.placeAnswerSources?.reviewSnippets?.[0] && (
                                <p className="text-xs text-gray-600 italic mb-3 line-clamp-2">
                                    "{chunk.maps.placeAnswerSources.reviewSnippets[0].content}"
                                </p>
                            )}
                            <a 
                                href={chunk.maps.uri} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="inline-flex items-center text-sm text-primary font-medium hover:underline"
                            >
                                View on Google Maps <ExternalLinkIcon className="w-3 h-3 ml-1" />
                            </a>
                        </div>
                    );
                }
                if (chunk.web) {
                     return (
                        <div key={index} className="border border-gray-200 rounded-xl p-4 hover:border-primary/50 transition-colors bg-gray-50/50">
                            <h4 className="font-semibold text-gray-800">{chunk.web.title}</h4>
                            <a 
                                href={chunk.web.uri} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="inline-flex items-center text-sm text-primary font-medium hover:underline mt-2"
                            >
                                Visit Website <ExternalLinkIcon className="w-3 h-3 ml-1" />
                            </a>
                        </div>
                    );
                }
                return null;
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};