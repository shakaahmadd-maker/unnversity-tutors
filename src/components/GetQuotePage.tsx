import React, { useState, useRef } from 'react';
import { User } from '../types';
import CountryCodePhoneInput from './CountryCodePhoneInput';
import { submitPublicFormInquiry } from '../utils/formLeadSubmission';

interface GetQuotePageProps {
  currentUser?: User | null;
  onNavigate?: (view: string) => void;
  tutors?: User[];
  onOpenChat?: (tutorId: string) => void;
}

// Compact custom vector SVG assets for visual indicators
const UploadCloudIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 sm:w-8 sm:h-8 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
  </svg>
);

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-red-500 hover:text-red-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const ChatBubbleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 sm:w-5 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
);

const ChevronRight = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);

const ChevronLeft = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
  </svg>
);

export default function GetQuotePage({ currentUser, onNavigate, tutors, onOpenChat }: GetQuotePageProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Core Form State
  const [selectedService, setSelectedService] = useState('Online tutoring');
  const [subject, setSubject] = useState('');
  const [studyLevel, setStudyLevel] = useState('Undergraduate / College');
  
  // Timeline State
  const [timelineType, setTimelineType] = useState('Flexible');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [deadlineTime, setDeadlineTime] = useState('');
  
  // Uploaded Documents List
  const [uploadedFiles, setUploadedFiles] = useState<{ id: string; name: string; size: string; progress: number }[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Notes, Deliverables & Contact Phone
  const [notes, setNotes] = useState('');
  const [selectedDeliverables, setSelectedDeliverables] = useState<string[]>([]);
  const [phoneCountryIso, setPhoneCountryIso] = useState('US');
  const [phoneLocal, setPhoneLocal] = useState('');
  const [phoneFull, setPhoneFull] = useState('');
  const [errors, setErrors] = useState<Record<string, string | null>>({});

  const deliverablesOptions = [
    { id: 'abstract', label: 'Abstract', description: 'Concise summary of your work.' },
    { id: 'executive-summary', label: 'Executive Summary', description: 'High-level overview for quick review.' },
    { id: 'proofread-by-editor', label: 'Proofread by Editor', description: 'Editorial pass for grammar and flow.' },
    { id: 'draft', label: 'Draft', description: 'Receive an interim draft for review.' },
    { id: 'daily-delivery-update', label: 'Daily Delivery Update', description: 'Progress updates as the work proceeds.' },
    { id: 'grammarly-report', label: 'Grammarly Report', description: 'Quality check with Grammarly.' },
    { id: 'turnitin-ai-report', label: 'Turnitin AI Report', description: 'AI detection insights.' },
    { id: 'turnitin-similarity-report', label: 'Turnitin Similarity Report', description: 'Similarity score report.' },
    { id: 'table-of-contents', label: 'Table of Contents', description: 'Structured contents page.' },
  ];

  const toggleDeliverable = (label: string) => {
    setSelectedDeliverables((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const stepsList = [
    { s: 1, label: 'Service Selection' },
    { s: 2, label: 'Study Level' },
    { s: 3, label: 'Deadline & Timeline' },
    { s: 4, label: 'Syllabus & Documents' },
    { s: 5, label: 'Connect Instant Chat' }
  ];

  // Core 4 Services Options
  const servicesList = [
    {
      id: 'Online tutoring',
      title: 'Online Tutoring',
      description: 'Live interactive workspace with concept coaching & problem solving.',
      badge: 'Interactive'
    },
    {
      id: 'Online assignment tutoring',
      title: 'Assignment Tutoring',
      description: 'Collaborative analysis of complex problems, codes, & homework.',
      badge: 'Assignment'
    },
    {
      id: 'Online courses work tutoring',
      title: 'Course Work Tutoring',
      description: 'Steady weekly structural guidance tracking term syllabus.',
      badge: 'Full Term'
    },
    {
      id: 'Online writing services',
      title: 'Writing Services',
      description: 'Formatting mechanics, citation auditing, & thesis planning.',
      badge: 'Writing'
    }
  ];

  // Specific Study Levels
  const studyLevels = [
    { level: 'High School', tag: 'Foundational', details: 'AP classes, IB diploma, college prep, & standard curricula.' },
    { level: 'Undergraduate / College', tag: 'Most Popular', details: 'Lower & upper division courses, major electives, & projects.' },
    { level: 'Graduate / Master\'s', tag: 'Advanced', details: 'Statistical models, graduate research, & thesis editing.' },
    { level: 'PhD / Doctoral Level', tag: 'Expert', details: 'Defense planning, research methodologies, & publications.' }
  ];

  // Quick subject selections
  const quickSubjects = [
    'Calculus & Math',
    'Organic Chemistry',
    'Applied Statistics',
    'Computer Science',
    'Accounting & Finance',
    'Essay Writing'
  ];

  // Validate current step prior to transition
  const validateCurrentStep = () => {
    const stepErrors: Record<string, string | null> = {};
    if (currentStep === 1) {
      if (!selectedService) {
        stepErrors.selectedService = 'Please select a core service to proceed.';
      }
      if (!subject.trim()) {
        stepErrors.subject = 'Please specify the target course or topic.';
      }
    } else if (currentStep === 2) {
      if (!studyLevel) {
        stepErrors.studyLevel = 'Please choose your current academic study level.';
      }
    } else if (currentStep === 3) {
      if (timelineType === 'Urgent' && (!deadlineDate || !deadlineTime)) {
        stepErrors.timeline = 'Please select a deadline date and time for urgent assistance.';
      }
    }
    setErrors(stepErrors);
    return Object.keys(stepErrors).filter(k => stepErrors[k] !== null).length === 0;
  };

  const handleNextStep = () => {
    if (validateCurrentStep()) {
      setCurrentStep((prev) => Math.min(prev + 1, 5));
    }
  };

  const handlePrevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addSimulatedFiles(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      addSimulatedFiles(e.target.files);
    }
  };

  const addSimulatedFiles = (filesList: FileList) => {
    const newFiles = Array.from(filesList).map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
      progress: 100
    }));
    setUploadedFiles((prev) => [...prev, ...newFiles]);
  };

  const deleteUploadedFile = (id: string) => {
    setUploadedFiles((prev) => prev.filter((file) => file.id !== id));
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateCurrentStep()) {
      const deadlineLabel =
        timelineType === 'Urgent' && deadlineDate
          ? `${deadlineDate}${deadlineTime ? ` ${deadlineTime}` : ''} (Urgent)`
          : timelineType;
      const detailsParts = [
        `Service: ${selectedService}`,
        `Study Level: ${studyLevel}`,
        `Timeline: ${deadlineLabel}`,
        selectedDeliverables.length > 0 ? `Deliverables: ${selectedDeliverables.join(', ')}` : '',
        uploadedFiles.length > 0 ? `Attached Files: ${uploadedFiles.map((f) => f.name).join(', ')}` : '',
        notes.trim() ? `Notes: ${notes.trim()}` : '',
      ].filter(Boolean);

      void submitPublicFormInquiry({
        formName: 'Get a Quote Wizard',
        sourcePage: '/get-a-quote',
        studentName: currentUser?.name || undefined,
        studentEmail: currentUser?.email || undefined,
        whatsappNumber: phoneFull || phoneLocal,
        subject: `${selectedService} — ${subject.trim() || 'Custom Request'}`,
        academicLevel: studyLevel,
        deadline: deadlineLabel,
        query: detailsParts.join(' | '),
      });
      setIsSubmitted(true);
    }
  };

  return (
    <div className="min-h-[85vh] bg-slate-50 flex items-center justify-center p-2.5 sm:p-5 md:p-8 font-sans selection:bg-orange-600 selection:text-white" id="service-selector-wizard">
      <div className="max-w-4xl w-full bg-white rounded-2xl md:rounded-3xl shadow-xl overflow-hidden border border-slate-200/90 flex flex-col md:flex-row">
        
        {/* ============================================================== */}
        {/* MOBILE COMPACT HEADER (Visible on mobile screens < md)        */}
        {/* ============================================================== */}
        <div className="md:hidden bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 p-3 text-white">
          <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
            <picture className="bg-white/95 px-2 py-1 rounded-lg shadow-xs">
              <source type="image/avif" srcSet="/logo-220.avif 220w, /logo-440.avif 440w" sizes="120px" />
              <source type="image/webp" srcSet="/logo-220.webp 220w, /logo-440.webp 440w" sizes="120px" />
              <img src="/logo.webp" alt="University Tutors" width={120} height={46} className="h-6 w-auto object-contain" />
            </picture>
            <div className="flex items-center gap-1.5">
              {!currentUser && (
                <button
                  type="button"
                  onClick={() => onNavigate?.('auth')}
                  className="font-bold text-[10px] bg-white text-orange-600 px-2.5 py-1 rounded-full shadow-xs cursor-pointer"
                >
                  Student Login
                </button>
              )}
              <span className="font-bold text-[10px] bg-white/20 px-2 py-0.5 rounded-full">
                Step {currentStep} of 5
              </span>
            </div>
          </div>
          {/* Slim progress bar */}
          <div className="w-full bg-black/15 h-1.5 rounded-full overflow-hidden mb-1">
            <div 
              className="bg-white h-full transition-all duration-300 rounded-full"
              style={{ width: `${(currentStep / 5) * 100}%` }}
            />
          </div>
          <div className="text-[11px] font-bold text-orange-100 flex items-center justify-between">
            <span>{stepsList[currentStep - 1]?.label}</span>
            <button
              onClick={() => onNavigate?.('home')}
              className="text-[10px] text-white/80 hover:text-white underline cursor-pointer"
            >
              Exit
            </button>
          </div>
        </div>

        {/* ============================================================== */}
        {/* DESKTOP SIDE PANEL (Visible on md: and above)                 */}
        {/* ============================================================== */}
        <div className="hidden md:flex md:w-72 lg:w-80 bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 p-6 text-white flex-col justify-between relative overflow-hidden shrink-0">
          <div className="relative z-10 space-y-4">
            <div className="bg-white/95 px-3 py-2 rounded-2xl w-fit shadow-sm">
              <picture>
                <source type="image/avif" srcSet="/logo-220.avif 220w, /logo-440.avif 440w" sizes="150px" />
                <source type="image/webp" srcSet="/logo-220.webp 220w, /logo-440.webp 440w" sizes="150px" />
                <img src="/logo.webp" alt="University Tutors" width={150} height={57} className="h-8 w-auto object-contain" />
              </picture>
            </div>

            <div>
              <h1 className="text-xl font-black tracking-tight leading-tight">
                Create Academic Request
              </h1>
              <p className="text-xs text-orange-100/90 mt-1">Get an instant tailored academic quote</p>
            </div>
          </div>

          {/* Stepper Progression Visualizer */}
          <div className="relative z-10 py-6 space-y-3">
            <span className="text-[9px] uppercase font-black tracking-widest text-orange-950 block">Matching Journey</span>
            <div className="space-y-2.5">
              {stepsList.map((stepItem) => (
                <div key={stepItem.s} className="flex items-center gap-2.5">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black transition-all ${
                    currentStep === stepItem.s 
                      ? 'bg-orange-950 text-white ring-2 ring-white/50 scale-105' 
                      : currentStep > stepItem.s 
                      ? 'bg-white text-orange-600 font-bold' 
                      : 'bg-orange-400/30 text-orange-200'
                  }`}>
                    {currentStep > stepItem.s ? '✓' : stepItem.s}
                  </div>
                  <span className={`text-xs transition-all ${
                    currentStep === stepItem.s ? 'text-white font-black' : 'text-orange-100/80'
                  }`}>
                    {stepItem.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 pt-3 border-t border-white/20 text-[11px] text-orange-50/80 leading-snug">
            Session data safely encrypts and syncs with matching advisors.
          </div>
        </div>

        {/* ============================================================== */}
        {/* RIGHT DYNAMIC FORM SECTION (Mobile density optimized)          */}
        {/* ============================================================== */}
        <div className="flex-1 p-3.5 sm:p-6 md:p-8 flex flex-col justify-between bg-white relative">
          
          {isSubmitted ? (
            /* CONVERSION SUCCESS SCREEN */
            <div className="my-auto text-center space-y-4 py-4 animate-fade-in">
              <div className="w-14 h-14 bg-orange-50 rounded-full flex items-center justify-center mx-auto border border-orange-200 shadow-xs">
                <span className="text-2xl text-orange-600 font-black">✓</span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-widest text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">Session Initialized</span>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight mt-1">Ready to Connect!</h2>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Specifications for <strong className="text-slate-900">{selectedService} ({subject})</strong> are synced.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl max-w-sm mx-auto space-y-3">
                <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-orange-600 uppercase">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  Matching Engaged
                </div>
                
                <button 
                  onClick={() => onNavigate && onNavigate(currentUser ? 'dashboard' : 'auth')}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs py-3 px-4 rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ChatBubbleIcon />
                  <span>{currentUser ? 'Open Student Dashboard Chat' : 'Student Login to Open Chat'}</span>
                </button>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => {
                    setIsSubmitted(false);
                    setCurrentStep(1);
                    setUploadedFiles([]);
                    setSubject('');
                    setNotes('');
                    setSelectedDeliverables([]);
                    setPhoneCountryIso('US');
                    setPhoneLocal('');
                    setPhoneFull('');
                  }}
                  className="text-xs font-bold text-slate-400 hover:text-orange-600 transition underline cursor-pointer"
                >
                  Start another inquiry
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col justify-between space-y-3 sm:space-y-5">
              
              {/* Desktop Header Bar */}
              <div className="hidden md:flex justify-between items-center pb-2 border-b border-slate-100">
                <button 
                  onClick={() => onNavigate?.('home')}
                  className="flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-orange-600 transition cursor-pointer"
                >
                  ← Back to Home
                </button>
                <div className="flex items-center gap-3">
                  {currentUser ? (
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                      Signed in: {currentUser.name || currentUser.email}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigate?.('auth')}
                      className="text-xs font-bold text-orange-600 hover:text-orange-700 bg-orange-50 hover:bg-orange-100 border border-orange-200 px-3 py-1 rounded-xl transition cursor-pointer"
                    >
                      Student Login
                    </button>
                  )}
                  <span className="text-[10px] font-mono text-slate-400 font-semibold">Step {currentStep} of 5</span>
                </div>
              </div>

              {/* STEP 1: Core Service Selection */}
              {currentStep === 1 && (
                <div className="space-y-3 sm:space-y-4 animate-fade-in text-left">
                  <div className="space-y-0.5">
                    <h2 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 tracking-tight leading-tight">
                      Select Target Service
                    </h2>
                    <p className="text-slate-400 text-xs">Choose the primary area of tutoring assistance.</p>
                  </div>

                  {/* 4 Core Services Compact Grid */}
                  <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                    {servicesList.map((service) => (
                      <div
                        key={service.id}
                        onClick={() => setSelectedService(service.id)}
                        className={`cursor-pointer p-2.5 sm:p-3 rounded-xl border-2 text-left transition-all ${
                          selectedService === service.id
                            ? 'border-orange-600 bg-orange-50/50 ring-2 ring-orange-200'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <span className="text-[8px] sm:text-[9px] font-black uppercase text-orange-700 bg-orange-50 px-1.5 py-0.5 rounded border border-orange-200 inline-block mb-1">
                          {service.badge}
                        </span>
                        <h3 className="font-extrabold text-xs sm:text-sm text-slate-900 leading-snug">{service.title}</h3>
                        <p className="text-slate-500 text-[10px] leading-tight mt-0.5 line-clamp-2">{service.description}</p>
                      </div>
                    ))}
                  </div>

                  {/* Compact Short Subject Input */}
                  <div className="space-y-1 pt-1 text-left">
                    <label className="text-xs font-bold text-slate-700 block">
                      Target Course or Subject *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Calculus II, Microeconomics, Organic Chemistry..."
                      value={subject}
                      onChange={(e) => {
                        setSubject(e.target.value);
                        if (errors.subject) setErrors((prev) => ({ ...prev, subject: null }));
                      }}
                      className={`w-full border-2 rounded-xl px-3 py-2 text-slate-800 placeholder-slate-400 font-semibold focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 transition-all text-xs sm:text-sm ${
                        errors.subject ? 'border-red-500' : 'border-slate-200'
                      }`}
                    />
                    {errors.subject && <p className="text-red-500 text-[11px] font-bold">{errors.subject}</p>}

                    {/* Compact Quick Suggestions */}
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {quickSubjects.map((qs) => (
                        <button
                          key={qs}
                          type="button"
                          onClick={() => {
                            setSubject(qs);
                            if (errors.subject) setErrors((prev) => ({ ...prev, subject: null }));
                          }}
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600 hover:bg-orange-50 hover:text-orange-600 transition cursor-pointer"
                        >
                          + {qs}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Academic Study Level Selection */}
              {currentStep === 2 && (
                <div className="space-y-3 sm:space-y-4 animate-fade-in text-left">
                  <div className="space-y-0.5">
                    <h2 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 tracking-tight leading-tight">
                      Current Academic Level
                    </h2>
                    <p className="text-slate-400 text-xs">Tutors and material depth will match this classification.</p>
                  </div>

                  <div className="space-y-2">
                    {studyLevels.map((lvl) => (
                      <div
                        key={lvl.level}
                        onClick={() => setStudyLevel(lvl.level)}
                        className={`cursor-pointer p-2.5 sm:p-3 rounded-xl border-2 transition-all flex items-center justify-between gap-3 ${
                          studyLevel === lvl.level
                            ? 'border-orange-600 bg-orange-50/50 ring-2 ring-orange-200'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="text-left">
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-xs sm:text-sm text-slate-900">{lvl.level}</span>
                            <span className="text-[8px] sm:text-[9px] font-bold uppercase text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">
                              {lvl.tag}
                            </span>
                          </div>
                          <p className="text-slate-500 text-[10px] mt-0.5 leading-snug">{lvl.details}</p>
                        </div>
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          studyLevel === lvl.level ? 'border-orange-600 bg-orange-600 text-white' : 'border-slate-300'
                        }`}>
                          {studyLevel === lvl.level && <span className="text-[9px] font-bold">✓</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 3: Deadline & Timeline */}
              {currentStep === 3 && (
                <div className="space-y-3 sm:space-y-4 animate-fade-in text-left">
                  <div className="space-y-0.5">
                    <h2 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 tracking-tight leading-tight">
                      Deadline &amp; Urgency
                    </h2>
                    <p className="text-slate-400 text-xs">Tell us when you need assistance delivered.</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { type: 'Urgent', desc: 'Next 24-48h', badge: 'Fast Track' },
                      { type: 'Standard', desc: '3 to 5 Days', badge: 'Standard' },
                      { type: 'Flexible', desc: '1+ Week', badge: 'Best Rate' }
                    ].map((t) => (
                      <button
                        key={t.type}
                        type="button"
                        onClick={() => setTimelineType(t.type)}
                        className={`p-2.5 sm:p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                          timelineType === t.type
                            ? 'border-orange-600 bg-orange-50/50 ring-2 ring-orange-200'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <span className="text-[8px] sm:text-[9px] font-bold uppercase text-orange-700 bg-orange-50 border border-orange-100 px-1 py-0.2 rounded mb-1 inline-block">
                          {t.badge}
                        </span>
                        <h3 className="font-extrabold text-xs sm:text-sm text-slate-900 leading-snug">{t.type}</h3>
                        <p className="text-slate-500 text-[10px] mt-0.5 leading-none">{t.desc}</p>
                      </button>
                    ))}
                  </div>

                  {timelineType === 'Urgent' && (
                    <div className="grid grid-cols-2 gap-2.5 animate-fade-in pt-1">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700">Deadline Date *</label>
                        <input
                          type="date"
                          value={deadlineDate}
                          onChange={(e) => setDeadlineDate(e.target.value)}
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full bg-white border-2 border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-orange-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700">Deadline Time *</label>
                        <input
                          type="time"
                          value={deadlineTime}
                          onChange={(e) => setDeadlineTime(e.target.value)}
                          className="w-full bg-white border-2 border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-orange-500"
                        />
                      </div>
                    </div>
                  )}
                  {errors.timeline && <p className="text-red-500 text-[11px] font-bold">{errors.timeline}</p>}
                </div>
              )}

              {/* STEP 4: Syllabus & Supporting Documents */}
              {currentStep === 4 && (
                <div className="space-y-3 animate-fade-in text-left">
                  <div className="space-y-0.5">
                    <h2 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 tracking-tight leading-tight">
                      Supporting Files &amp; Notes
                    </h2>
                    <p className="text-slate-400 text-xs">Attach syllabus files, rubrics, or instructions (optional).</p>
                  </div>

                  {/* Compact Drag & Drop Area */}
                  <div 
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-3.5 sm:p-5 text-center transition-all cursor-pointer ${
                      isDragging 
                        ? 'border-orange-500 bg-orange-50/20' 
                        : 'border-slate-250 hover:border-orange-400 bg-slate-50/50'
                    }`}
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      multiple 
                      accept=".pdf,.doc,.docx,.zip,.rar,.ppt,.pptx,image/*"
                      onChange={handleFileSelect}
                      className="hidden" 
                    />
                    <div className="flex justify-center mb-1">
                      <UploadCloudIcon />
                    </div>
                    <p className="text-xs text-slate-700 font-bold">
                      Tap to upload or drop files here
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium">PDF, Word, Images, Zip (Max 25MB)</p>
                  </div>

                  {uploadedFiles.length > 0 && (
                    <div className="space-y-1.5 text-left max-h-24 overflow-y-auto">
                      {uploadedFiles.map((file) => (
                        <div key={file.id} className="bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200 flex items-center justify-between text-xs">
                          <span className="truncate max-w-[85%] font-medium text-slate-800">{file.name}</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteUploadedFile(file.id);
                            }}
                            className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                          >
                            <TrashIcon />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Compact Textarea for notes */}
                  <div className="space-y-1 text-left">
                    <label className="text-xs font-bold text-slate-700">Additional Instructions</label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Outline any key assignment objectives, formatting preferences, or notes."
                      className="w-full bg-white border-2 border-slate-200 rounded-xl p-2.5 text-xs font-semibold focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  {/* Deliverables (Optional) 3-Column Selection Grid */}
                  <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5 text-left">
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900">Deliverables (Optional)</h3>
                      <p className="text-[11px] text-slate-500">Select any additional services you require.</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {deliverablesOptions.map((item) => {
                        const isChecked = selectedDeliverables.includes(item.label);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="checkbox"
                            aria-checked={isChecked}
                            onClick={() => toggleDeliverable(item.label)}
                            className={`text-left flex items-start gap-2.5 p-2 rounded-lg transition-all cursor-pointer ${
                              isChecked
                                ? 'bg-orange-50/70 border border-orange-300'
                                : 'bg-white border border-transparent hover:border-orange-200 hover:bg-orange-50/20'
                            }`}
                          >
                            <span
                              className={`mt-0.5 w-4 h-4 rounded-[4px] flex items-center justify-center shrink-0 text-[10px] font-bold transition-colors ${
                                isChecked
                                  ? 'bg-[#F97316] border-2 border-[#F97316] text-white'
                                  : 'bg-white border-2 border-[#F97316] text-transparent'
                              }`}
                            >
                              ✓
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 leading-snug">{item.label}</div>
                              <div className="text-[10px] text-slate-500 leading-snug mt-0.5">{item.description}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5: Connect Instant Chat */}
              {currentStep === 5 && (
                <div className="space-y-3 animate-fade-in text-left">
                  <div className="space-y-0.5">
                    <h2 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 tracking-tight leading-tight">
                      Confirm &amp; Connect
                    </h2>
                    <p className="text-slate-400 text-xs">Review your request summary before matching.</p>
                  </div>

                  <div className="bg-orange-50/50 border border-orange-200/80 rounded-xl p-3 sm:p-4 space-y-2">
                    <h3 className="font-extrabold text-xs sm:text-sm text-slate-900">Request Summary:</h3>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Service:</span>
                        <p className="font-bold text-slate-800 text-xs">{selectedService}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Subject:</span>
                        <p className="font-bold text-slate-800 text-xs truncate">{subject}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Study Level:</span>
                        <p className="font-bold text-slate-800 text-xs">{studyLevel}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Timeline:</span>
                        <p className="font-bold text-slate-800 text-xs">{timelineType}</p>
                      </div>
                    </div>
                    {notes && (
                      <div className="border-t border-orange-100 pt-1.5">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Notes:</span>
                        <p className="text-slate-700 text-xs italic font-medium truncate">"{notes}"</p>
                      </div>
                    )}
                    {selectedDeliverables.length > 0 && (
                      <div className="border-t border-orange-100 pt-1.5">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Deliverables:</span>
                        <p className="text-orange-700 text-xs font-bold">{selectedDeliverables.join(', ')}</p>
                      </div>
                    )}
                    {uploadedFiles.length > 0 && (
                      <div className="border-t border-orange-100 pt-1.5">
                        <p className="text-slate-700 text-xs font-bold">✓ {uploadedFiles.length} file(s) attached</p>
                      </div>
                    )}
                    {phoneFull && (
                      <div className="border-t border-orange-100 pt-1.5">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">WhatsApp / Phone:</span>
                        <p className="text-slate-800 text-xs font-bold">{phoneFull}</p>
                      </div>
                    )}
                  </div>

                  {/* Contact Phone / WhatsApp with Searchable Country Code Selector */}
                  <div className="space-y-1.5 pt-1">
                    <label htmlFor="quote-step5-phone" className="text-xs font-bold text-slate-700 block">
                      WhatsApp / Phone Number (for faster quote delivery)
                    </label>
                    <CountryCodePhoneInput
                      id="quote-step5-phone"
                      countryIso={phoneCountryIso}
                      value={phoneLocal}
                      onChange={(local, full, country) => {
                        setPhoneLocal(local);
                        setPhoneFull(full);
                        setPhoneCountryIso(country.iso);
                      }}
                      onCountryChange={(country, full) => {
                        setPhoneCountryIso(country.iso);
                        setPhoneFull(full);
                      }}
                      placeholder="Enter phone or WhatsApp number"
                      size="sm"
                      variant="default"
                    />
                  </div>
                </div>
              )}

              {/* Bottom Navigation Buttons */}
              <div className="flex justify-between items-center pt-3 border-t border-slate-100 shrink-0">
                {currentStep > 1 ? (
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="flex items-center gap-1 text-slate-600 hover:text-slate-900 font-bold text-xs py-2 px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition cursor-pointer"
                  >
                    <ChevronLeft />
                    <span>Back</span>
                  </button>
                ) : (
                  <div></div>
                )}

                {currentStep < 5 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs sm:text-sm py-2 sm:py-2.5 px-4 sm:px-6 rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Continue</span>
                    <ChevronRight />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinalSubmit}
                    className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs sm:text-sm py-2 sm:py-2.5 px-5 sm:px-6 rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Submit Request</span>
                    <ChevronRight />
                  </button>
                )}
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
