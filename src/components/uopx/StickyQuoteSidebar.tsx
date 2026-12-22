import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  OFFICIAL_WHATSAPP_DISPLAY,
  buildWhatsAppPrefillUrl,
  submitPublicFormInquiry,
} from '../../utils/formLeadSubmission';

interface StickyQuoteSidebarProps {
  defaultSubject: string;
  sourcePath: string;
  pageLabel: string;
}

export const StickyQuoteSidebar: React.FC<StickyQuoteSidebarProps> = ({
  defaultSubject,
  sourcePath,
  pageLabel,
}) => {
  const [courseOrSubject, setCourseOrSubject] = useState(defaultSubject);
  const [deadline, setDeadline] = useState('');
  const [contact, setContact] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setCourseOrSubject(defaultSubject);
    setSubmitted(false);
    setErrorMsg('');
  }, [defaultSubject, sourcePath]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanSubject = courseOrSubject.trim();
    const cleanDeadline = deadline.trim();
    const cleanContact = contact.trim();

    if (!cleanSubject) {
      setErrorMsg('Please enter your UOPX course code or subject.');
      return;
    }
    if (!cleanContact) {
      setErrorMsg('Please enter your email or WhatsApp number so we can reply.');
      return;
    }

    const isEmail = cleanContact.includes('@');
    setSubmitting(true);

    const res = await submitPublicFormInquiry({
      formName: 'Get Assignment Instantly',
      sourcePage: sourcePath,
      subject: `UOPX Inquiry: ${cleanSubject}`,
      deadline: cleanDeadline || 'Upcoming UOPX Deadline',
      studentEmail: isEmail ? cleanContact : undefined,
      whatsappNumber: !isEmail ? cleanContact : undefined,
      academicLevel: 'University of Phoenix (UOPX)',
      query: `UOPX Page: ${pageLabel} (${sourcePath}) | Course/Topic: ${cleanSubject} | Deadline: ${
        cleanDeadline || 'Flexible'
      } | Contact: ${cleanContact}`,
    });

    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Could not submit right now. Please tap WhatsApp below for instant help.');
      return;
    }

    setSubmitted(true);
    setDeadline('');
    setContact('');
  };

  const whatsappHref = buildWhatsAppPrefillUrl({
    subject: courseOrSubject.trim() || defaultSubject,
    deadline: deadline.trim() || undefined,
    email: contact.includes('@') ? contact.trim() : undefined,
    phone: !contact.includes('@') && contact.trim() ? contact.trim() : undefined,
    sourcePage: sourcePath,
    formName: 'Get Assignment Instantly',
  });

  return (
    <aside
      aria-label="Request a University of Phoenix Tutoring Quote"
      className="w-full min-w-0 lg:sticky lg:top-24"
    >
      <div className="overflow-hidden rounded-2xl border border-orange-200/90 bg-white shadow-lg shadow-orange-950/5">
        {/* Top Accent Header */}
        <div className="bg-gradient-to-br from-[#FF6B00] to-[#EA580C] px-5 py-5 text-white sm:px-6">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-orange-100">
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>University of Phoenix (UOPX) Desk</span>
          </div>
          <h2 className="mt-1.5 text-xl font-bold leading-snug tracking-tight text-white">
            Get a Fast UOPX Tutor Match
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-orange-50/95">
            Share your course code and MST deadline—get a custom quote in under 15 minutes.
          </p>
        </div>

        {/* Form Body */}
        <div className="p-5 sm:p-6">
          {submitted ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-left">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#1F2937]">Quote Request Received</p>
                  <p className="mt-1 text-xs leading-relaxed text-gray-700">
                    Our University of Phoenix coordinator is matching your request right now. Need an immediate response? Message us directly on WhatsApp below.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-3 text-xs font-semibold text-[#FF6B00] underline-offset-2 hover:underline"
                  >
                    Submit another course inquiry
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="uopx-sidebar-course"
                  className="block text-xs font-semibold text-[#1F2937]"
                >
                  Course Code / Subject
                </label>
                <input
                  id="uopx-sidebar-course"
                  type="text"
                  required
                  value={courseOrSubject}
                  onChange={(e) => setCourseOrSubject(e.target.value)}
                  placeholder="e.g., LDR/531, FIN/571, ACC/290"
                  className="mt-1.5 w-full rounded-xl border border-gray-200 bg-[#FAF6F0]/60 px-3.5 py-2.5 text-sm text-[#1F2937] placeholder-gray-400 transition focus:border-[#FF6B00] focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="uopx-sidebar-deadline"
                  className="block text-xs font-semibold text-[#1F2937]"
                >
                  Deadline (MST)
                </label>
                <input
                  id="uopx-sidebar-deadline"
                  type="text"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  placeholder="e.g., Thursday 11:59 PM or Monday night"
                  className="mt-1.5 w-full rounded-xl border border-gray-200 bg-[#FAF6F0]/60 px-3.5 py-2.5 text-sm text-[#1F2937] placeholder-gray-400 transition focus:border-[#FF6B00] focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="uopx-sidebar-contact"
                  className="block text-xs font-semibold text-[#1F2937]"
                >
                  Email or WhatsApp Number
                </label>
                <input
                  id="uopx-sidebar-contact"
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="you@email.com or +1 (555) 123-4567"
                  className="mt-1.5 w-full rounded-xl border border-gray-200 bg-[#FAF6F0]/60 px-3.5 py-2.5 text-sm text-[#1F2937] placeholder-gray-400 transition focus:border-[#FF6B00] focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>

              {errorMsg && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B00] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#EA580C] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send className="h-4 w-4 shrink-0" />
                <span>{submitting ? 'Sending Request...' : 'Get Free UOPX Quote'}</span>
              </button>
            </form>
          )}

          {/* Direct WhatsApp Divider & CTA */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-xs font-medium text-gray-500">or chat live right now</span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-600/20 bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span>WhatsApp UOPX Tutor Desk</span>
          </a>
          <p className="mt-2 text-center text-xs text-gray-500 tabular-nums">
            Instant WhatsApp: {OFFICIAL_WHATSAPP_DISPLAY}
          </p>

          {/* Compact Trust Footers */}
          <div className="mt-5 space-y-2.5 border-t border-gray-100 pt-4 text-xs text-gray-600">
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B00]" />
              <span>24/7 scheduling aligned to UOPX Thursday &amp; Monday MST cutoffs.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B00]" />
              <span>100% confidential 1-on-1 coaching with APA 7th rubric audits.</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default StickyQuoteSidebar;
