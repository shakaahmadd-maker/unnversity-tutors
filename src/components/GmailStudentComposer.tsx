import React, { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link2,
  Paperclip,
  Trash2,
  Minus,
  Maximize2,
  Minimize2,
  X,
  Send,
  AlertCircle,
  CheckCircle2,
  FileText,
  RemoveFormatting,
  ChevronDown,
} from 'lucide-react';
import {
  fetchAdminEmailConfigStatus,
  sendAdminStudentEmail,
  type AdminEmailConfigStatus,
} from '../lib/apiClient';
import type { AdminSentEmailRecord } from '../types';

export interface GmailComposerStudentTarget {
  id: string;
  name: string;
  email: string;
  latestAssignmentTitle?: string;
}

interface GmailStudentComposerProps {
  student: GmailComposerStudentTarget;
  initialSubject?: string;
  initialBodyText?: string;
  onClose: () => void;
  onEmailSent?: (record: AdminSentEmailRecord) => void;
}

const EMAIL_REGEX = /^[^\s@<>()[\]\\,;:\"]+@[^\s@<>()[\]\\,;:\"]+\.[^\s@<>()[\]\\,;:\"]+$/;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isSafeHref(raw: string): boolean {
  const trimmed = raw.trim().toLowerCase();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:')
  );
}

interface EmailTemplateOption {
  id: string;
  label: string;
  build: (studentName: string, assignmentTitle?: string) => { subject: string; paragraphs: string[] };
}

const EMAIL_TEMPLATES: EmailTemplateOption[] = [
  {
    id: 'blank',
    label: 'Custom Blank Email',
    build: (studentName) => ({
      subject: '',
      paragraphs: [`Hi ${studentName.split(' ')[0] || 'there'},`, '', 'Best regards,', 'University Tutors Support Team', 'support@university-tutors.com'],
    }),
  },
  {
    id: 'request_brief',
    label: 'Request Assignment File / Brief',
    build: (studentName, assignmentTitle) => ({
      subject: assignmentTitle
        ? `Please share your assignment file for: ${assignmentTitle}`
        : 'Please share your assignment brief / document',
      paragraphs: [
        `Hi ${studentName.split(' ')[0] || 'there'},`,
        `Thank you for submitting your request${assignmentTitle ? ` for "${assignmentTitle}"` : ''} on University Tutors.`,
        'We noticed that no document or assignment brief file is attached to your request yet. To help your matched tutor review your requirements accurately and provide an exact quote, please reply directly to this email with your assignment prompt, syllabus, or reference files attached (or upload them in your Student Portal chat).',
        'Once received, we will notify your tutor immediately so we can get started.',
        'Best regards,',
        'University Tutors Support Team',
        'support@university-tutors.com',
      ],
    }),
  },
  {
    id: 'tutor_matched',
    label: 'Tutor Assigned & Session Ready',
    build: (studentName, assignmentTitle) => ({
      subject: assignmentTitle
        ? `Tutor matched for your request: ${assignmentTitle}`
        : 'Your subject specialist is ready on University Tutors',
      paragraphs: [
        `Hi ${studentName.split(' ')[0] || 'there'},`,
        `Great news! We have assigned a subject specialist to assist you with ${assignmentTitle ? `"${assignmentTitle}"` : 'your academic request'}.`,
        'Please log in to your University Tutors Student Portal to open your live chat room, review progress updates, and share any extra rubric notes.',
        'If you need any assistance, reply to this email anytime.',
        'Best regards,',
        'University Tutors Support Team',
        'support@university-tutors.com',
      ],
    }),
  },
  {
    id: 'payment_followup',
    label: 'Quote & Invoice Follow-Up',
    build: (studentName, assignmentTitle) => ({
      subject: assignmentTitle
        ? `Quote & next steps for: ${assignmentTitle}`
        : 'Your University Tutors quote is ready',
      paragraphs: [
        `Hi ${studentName.split(' ')[0] || 'there'},`,
        `Your custom quote for ${assignmentTitle ? `"${assignmentTitle}"` : 'your tutoring request'} is now ready in your Student Portal.`,
        'Once your escrow payment is confirmed, your specialist will begin immediately and share milestone updates in your portal chat.',
        'Please let us know if you have any questions about scope or deadlines.',
        'Best regards,',
        'University Tutors Support Team',
        'support@university-tutors.com',
      ],
    }),
  },
  {
    id: 'work_completed',
    label: 'Completed Deliverable Ready',
    build: (studentName, assignmentTitle) => ({
      subject: assignmentTitle
        ? `Completed work ready for review: ${assignmentTitle}`
        : 'Your completed academic deliverable is ready',
      paragraphs: [
        `Hi ${studentName.split(' ')[0] || 'there'},`,
        `Your specialist has completed ${assignmentTitle ? `"${assignmentTitle}"` : 'your assignment'}, and the files are ready for you to review and download in your Student Portal.`,
        'Please review the deliverable and let us know if you need any clarifications or revisions.',
        'Best regards,',
        'University Tutors Support Team',
        'support@university-tutors.com',
      ],
    }),
  },
];

export default function GmailStudentComposer({
  student,
  initialSubject = '',
  initialBodyText = '',
  onClose,
  onEmailSent,
}: GmailStudentComposerProps) {
  const [isMinimized, setIsMinimized] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const [toList, setToList] = useState<string[]>(() =>
    student.email && EMAIL_REGEX.test(student.email.trim()) ? [student.email.trim()] : []
  );
  const [toInput, setToInput] = useState('');

  const [showCc, setShowCc] = useState(false);
  const [ccList, setCcList] = useState<string[]>([]);
  const [ccInput, setCcInput] = useState('');

  const [showBcc, setShowBcc] = useState(false);
  const [bccList, setBccList] = useState<string[]>([]);
  const [bccInput, setBccInput] = useState('');

  const [subject, setSubject] = useState(initialSubject);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('blank');

  const [showFormattingBar, setShowFormattingBar] = useState(true);
  const [showLinkPopover, setShowLinkPopover] = useState(false);
  const [linkText, setLinkText] = useState('');
  const [linkUrl, setLinkUrl] = useState('https://university-tutors.com');

  const [attachments, setAttachments] = useState<File[]>([]);
  const [smtpStatus, setSmtpStatus] = useState<AdminEmailConfigStatus | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const editorRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const populateEditorParagraphs = (paragraphs: string[]) => {
    const el = editorRef.current;
    if (!el) return;
    el.replaceChildren();
    for (const line of paragraphs) {
      const p = document.createElement('p');
      p.style.margin = '0 0 10px 0';
      if (line.trim() === '') {
        p.appendChild(document.createElement('br'));
      } else {
        p.textContent = line;
      }
      el.appendChild(p);
    }
  };

  useEffect(() => {
    let active = true;
    fetchAdminEmailConfigStatus()
      .then((status) => {
        if (active) setSmtpStatus(status);
      })
      .catch(() => {
        // Ignore if transient; send handler will also validate
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!editorRef.current) return;
    if (initialBodyText.trim()) {
      populateEditorParagraphs(initialBodyText.split('\n'));
    } else {
      populateEditorParagraphs(
        EMAIL_TEMPLATES[0].build(student.name, student.latestAssignmentTitle).paragraphs
      );
    }
  }, [student.id]);

  const commitChipInput = (
    raw: string,
    existing: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    setInput: React.Dispatch<React.SetStateAction<string>>
  ) => {
    const candidates = raw
      .split(/[,;\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (candidates.length === 0) return;

    const invalid = candidates.filter((c) => !EMAIL_REGEX.test(c));
    if (invalid.length > 0) {
      setErrorMsg(`Invalid email address: ${invalid[0]}`);
      return;
    }

    setErrorMsg(null);
    const merged = Array.from(new Set([...existing, ...candidates]));
    setList(merged);
    setInput('');
  };

  const applyTemplate = (templateId: string) => {
    setSelectedTemplateId(templateId);
    const found = EMAIL_TEMPLATES.find((t) => t.id === templateId);
    if (!found) return;
    const built = found.build(student.name, student.latestAssignmentTitle);
    if (built.subject) {
      setSubject(built.subject);
    }
    populateEditorParagraphs(built.paragraphs);
    setErrorMsg(null);
  };

  const execEditorCommand = (command: string, value?: string) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, value);
  };

  const handleInsertLink = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = linkUrl.trim();
    if (!isSafeHref(cleanUrl)) {
      setErrorMsg('Please enter a valid http://, https://, or mailto: link.');
      return;
    }
    if (!editorRef.current) return;
    editorRef.current.focus();
    const a = document.createElement('a');
    a.href = cleanUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.style.color = '#0B57D0';
    a.style.textDecoration = 'underline';
    a.textContent = linkText.trim() || cleanUrl;

    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0 && editorRef.current.contains(selection.anchorNode)) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      range.insertNode(a);
      range.setStartAfter(a);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    } else {
      editorRef.current.appendChild(a);
    }

    setShowLinkPopover(false);
    setLinkText('');
    setErrorMsg(null);
  };

  const handleAttachFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = '';
    if (files.length === 0) return;

    const next = [...attachments, ...files];
    if (next.length > 5) {
      setErrorMsg('Maximum 5 attachments allowed per email.');
      return;
    }
    const totalBytes = next.reduce((acc, f) => acc + f.size, 0);
    if (totalBytes > 15 * 1024 * 1024) {
      setErrorMsg('Total attachment size cannot exceed 15 MB.');
      return;
    }
    setErrorMsg(null);
    setAttachments(next);
  };

  const handleSend = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    // Flush any pending typed email in To/Cc/Bcc inputs
    let finalTo = [...toList];
    if (toInput.trim()) {
      const cand = toInput.trim();
      if (!EMAIL_REGEX.test(cand)) {
        setErrorMsg(`Invalid "To" email address: ${cand}`);
        return;
      }
      finalTo = Array.from(new Set([...finalTo, cand]));
      setToList(finalTo);
      setToInput('');
    }

    let finalCc = [...ccList];
    if (ccInput.trim()) {
      const cand = ccInput.trim();
      if (!EMAIL_REGEX.test(cand)) {
        setErrorMsg(`Invalid "Cc" email address: ${cand}`);
        return;
      }
      finalCc = Array.from(new Set([...finalCc, cand]));
      setCcList(finalCc);
      setCcInput('');
    }

    let finalBcc = [...bccList];
    if (bccInput.trim()) {
      const cand = bccInput.trim();
      if (!EMAIL_REGEX.test(cand)) {
        setErrorMsg(`Invalid "Bcc" email address: ${cand}`);
        return;
      }
      finalBcc = Array.from(new Set([...finalBcc, cand]));
      setBccList(finalBcc);
      setBccInput('');
    }

    if (finalTo.length === 0) {
      setErrorMsg('Please specify at least one recipient email address.');
      return;
    }
    if (!subject.trim()) {
      setErrorMsg('Please enter an email subject.');
      return;
    }

    const bodyHtml = editorRef.current?.innerHTML?.trim() || '';
    const bodyText = editorRef.current?.innerText?.trim() || '';
    if (!bodyText && !bodyHtml) {
      setErrorMsg('Please write a message before sending.');
      return;
    }

    setIsSending(true);
    try {
      const result = await sendAdminStudentEmail({
        studentId: student.id,
        studentName: student.name,
        to: finalTo,
        cc: finalCc,
        bcc: finalBcc,
        subject: subject.trim(),
        bodyHtml,
        bodyText,
        attachments,
      });

      setSuccessMsg(`Email sent to ${finalTo.join(', ')} from ${result.deliveredFrom}`);
      if (result.email && onEmailSent) {
        onEmailSent(result.email);
      }
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to send email right now.');
    } finally {
      setIsSending(false);
    }
  };

  if (isMinimized) {
    return (
      <div
        className="fixed bottom-0 right-4 sm:right-6 z-[60] w-80 bg-[#F2F6FC] text-[#1F1F1F] rounded-t-xl shadow-2xl border border-slate-300 flex items-center justify-between px-4 py-2.5 cursor-pointer"
        onClick={() => setIsMinimized(false)}
        role="region"
        aria-label="Minimized email composer"
      >
        <div className="min-w-0 pr-2">
          <span className="text-xs font-semibold truncate block">
            {subject.trim() || `New Message · ${student.name}`}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsMinimized(false);
            }}
            className="p-1 rounded hover:bg-slate-200/80 text-slate-600 cursor-pointer"
            title="Restore"
            aria-label="Restore composer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="p-1 rounded hover:bg-slate-200/80 text-slate-600 cursor-pointer"
            title="Close"
            aria-label="Close composer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={
        isExpanded
          ? 'fixed inset-0 z-[60] bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-6'
          : 'fixed bottom-0 right-0 sm:right-6 z-[60] w-full sm:w-[580px] max-w-full'
      }
      role="dialog"
      aria-modal={isExpanded}
      aria-label={`Compose email to ${student.name}`}
    >
      <div
        className={`bg-white flex flex-col border border-slate-200 shadow-2xl overflow-hidden text-left ${
          isExpanded
            ? 'w-full max-w-3xl h-[86vh] rounded-2xl'
            : 'w-full h-[85vh] sm:h-[600px] sm:rounded-t-2xl'
        }`}
      >
        {/* Gmail Top Title Bar */}
        <div className="bg-[#F2F6FC] text-[#1F1F1F] px-4 py-2.5 flex items-center justify-between border-b border-slate-200/80 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[13px] font-semibold truncate">
              {subject.trim() ? subject.trim() : `New Message`}
            </span>
            <span className="text-[11px] text-slate-500 truncate hidden sm:inline">
              · {student.name}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setIsMinimized(true)}
              className="p-1.5 rounded hover:bg-slate-200/80 text-slate-600 cursor-pointer"
              title="Minimize"
              aria-label="Minimize compose window"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              className="p-1.5 rounded hover:bg-slate-200/80 text-slate-600 cursor-pointer"
              title={isExpanded ? 'Dock to corner' : 'Full screen'}
              aria-label={isExpanded ? 'Exit full screen' : 'Expand compose window'}
            >
              {isExpanded ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded hover:bg-slate-200/80 text-slate-600 cursor-pointer"
              title="Save & close"
              aria-label="Close compose window"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* SMTP Warning if unconfigured on server */}
        {smtpStatus && !smtpStatus.configured && (
          <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 text-amber-800 text-[11px] flex items-center gap-2 shrink-0">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>
              SMTP credentials are not configured yet on the backend (set{' '}
              <code className="font-mono font-semibold">SMTP_HOST</code>,{' '}
              <code className="font-mono font-semibold">SMTP_USER</code>, and{' '}
              <code className="font-mono font-semibold">SMTP_PASSWORD</code> in Dokploy).
            </span>
          </div>
        )}

        {/* Header Fields: From / To / Cc / Bcc / Subject */}
        <div className="px-4 text-[13px] text-slate-800 shrink-0 bg-white">
          {/* From row */}
          <div className="flex items-center justify-between gap-2 py-2 border-b border-slate-200/80">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-slate-500 w-10 shrink-0 text-xs">From</span>
              <span className="font-medium text-slate-800 truncate">
                {smtpStatus?.fromHeader || 'University Tutors <support@university-tutors.com>'}
              </span>
            </div>
            <span className="text-[11px] text-emerald-700 font-medium shrink-0 hidden sm:inline">
              Reply-To: support@university-tutors.com
            </span>
          </div>

          {/* To row */}
          <div className="flex items-start justify-between gap-2 py-1.5 border-b border-slate-200/80">
            <div className="flex items-center flex-wrap gap-1.5 flex-1 min-w-0">
              <span className="text-slate-500 w-10 shrink-0 text-xs py-1">To</span>
              {toList.map((addr) => (
                <span
                  key={addr}
                  className="inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full border border-slate-300 bg-white text-xs font-medium text-slate-800 max-w-full"
                >
                  <span className="w-5 h-5 rounded-full bg-[#0B57D0] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                    {addr.charAt(0).toUpperCase()}
                  </span>
                  <span className="truncate max-w-[200px]">{addr}</span>
                  <button
                    type="button"
                    onClick={() => setToList((prev) => prev.filter((x) => x !== addr))}
                    className="text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label={`Remove ${addr}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <input
                type="email"
                value={toInput}
                onChange={(e) => setToInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',' || e.key === 'Tab') {
                    if (toInput.trim()) {
                      e.preventDefault();
                      commitChipInput(toInput, toList, setToList, setToInput);
                    }
                  } else if (e.key === 'Backspace' && !toInput && toList.length > 0) {
                    setToList((prev) => prev.slice(0, -1));
                  }
                }}
                onBlur={() => {
                  if (toInput.trim()) {
                    commitChipInput(toInput, toList, setToList, setToInput);
                  }
                }}
                placeholder={toList.length === 0 ? 'Add recipient email...' : ''}
                className="flex-1 min-w-[140px] py-1 text-[13px] text-slate-900 placeholder-slate-400 focus:outline-none bg-transparent"
              />
            </div>
            <div className="flex items-center gap-2 pt-1 shrink-0 text-xs text-slate-500">
              {!showCc && (
                <button
                  type="button"
                  onClick={() => setShowCc(true)}
                  className="hover:text-slate-900 hover:underline cursor-pointer"
                >
                  Cc
                </button>
              )}
              {!showBcc && (
                <button
                  type="button"
                  onClick={() => setShowBcc(true)}
                  className="hover:text-slate-900 hover:underline cursor-pointer"
                >
                  Bcc
                </button>
              )}
            </div>
          </div>

          {/* Cc row */}
          {showCc && (
            <div className="flex items-center flex-wrap gap-1.5 py-1.5 border-b border-slate-200/80">
              <span className="text-slate-500 w-10 shrink-0 text-xs">Cc</span>
              {ccList.map((addr) => (
                <span
                  key={addr}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-slate-300 bg-slate-50 text-xs font-medium text-slate-800"
                >
                  <span>{addr}</span>
                  <button
                    type="button"
                    onClick={() => setCcList((prev) => prev.filter((x) => x !== addr))}
                    className="text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label={`Remove Cc ${addr}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <input
                type="email"
                value={ccInput}
                onChange={(e) => setCcInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',' || e.key === 'Tab') {
                    if (ccInput.trim()) {
                      e.preventDefault();
                      commitChipInput(ccInput, ccList, setCcList, setCcInput);
                    }
                  }
                }}
                onBlur={() => {
                  if (ccInput.trim()) commitChipInput(ccInput, ccList, setCcList, setCcInput);
                }}
                placeholder="Add Cc recipients..."
                className="flex-1 min-w-[140px] py-1 text-[13px] text-slate-900 placeholder-slate-400 focus:outline-none bg-transparent"
              />
            </div>
          )}

          {/* Bcc row */}
          {showBcc && (
            <div className="flex items-center flex-wrap gap-1.5 py-1.5 border-b border-slate-200/80">
              <span className="text-slate-500 w-10 shrink-0 text-xs">Bcc</span>
              {bccList.map((addr) => (
                <span
                  key={addr}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-slate-300 bg-slate-50 text-xs font-medium text-slate-800"
                >
                  <span>{addr}</span>
                  <button
                    type="button"
                    onClick={() => setBccList((prev) => prev.filter((x) => x !== addr))}
                    className="text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label={`Remove Bcc ${addr}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <input
                type="email"
                value={bccInput}
                onChange={(e) => setBccInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',' || e.key === 'Tab') {
                    if (bccInput.trim()) {
                      e.preventDefault();
                      commitChipInput(bccInput, bccList, setBccList, setBccInput);
                    }
                  }
                }}
                onBlur={() => {
                  if (bccInput.trim()) commitChipInput(bccInput, bccList, setBccList, setBccInput);
                }}
                placeholder="Add Bcc recipients..."
                className="flex-1 min-w-[140px] py-1 text-[13px] text-slate-900 placeholder-slate-400 focus:outline-none bg-transparent"
              />
            </div>
          )}

          {/* Subject row */}
          <div className="flex items-center gap-2 py-2 border-b border-slate-200/80">
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              className="w-full text-[13px] font-medium text-slate-900 placeholder-slate-400 focus:outline-none bg-transparent"
            />
            <div className="relative shrink-0">
              <select
                value={selectedTemplateId}
                onChange={(e) => applyTemplate(e.target.value)}
                aria-label="Choose email template"
                className="appearance-none bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-[11px] font-medium pl-2.5 pr-6 py-1 rounded-md border border-slate-200 cursor-pointer focus:outline-none"
              >
                {EMAIL_TEMPLATES.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3 h-3 text-slate-500 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>

        {/* Message Body Editor */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 bg-white">
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-multiline="true"
            aria-label="Email message body"
            className="min-h-full text-[13.5px] leading-relaxed text-slate-900 focus:outline-none [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
          />
        </div>

        {/* Attachments Strip */}
        {attachments.length > 0 && (
          <div className="px-4 py-2 border-t border-slate-100 bg-slate-50/70 flex flex-wrap gap-2 shrink-0">
            {attachments.map((file, idx) => (
              <div
                key={`${file.name}-${idx}`}
                className="inline-flex items-center gap-2 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 shadow-2xs"
              >
                <FileText className="w-3.5 h-3.5 text-[#0B57D0] shrink-0" />
                <span className="font-medium truncate max-w-[160px]">{file.name}</span>
                <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                  {formatBytes(file.size)}
                </span>
                <button
                  type="button"
                  onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                  aria-label={`Remove ${file.name}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Inline Link Popover */}
        {showLinkPopover && (
          <form
            onSubmit={handleInsertLink}
            className="px-4 py-2.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={linkText}
              onChange={(e) => setLinkText(e.target.value)}
              placeholder="Text to display"
              className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B57D0] w-36"
            />
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://..."
              required
              className="flex-1 min-w-[160px] px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0B57D0]"
            />
            <button
              type="submit"
              className="px-3 py-1.5 text-xs font-semibold bg-[#0B57D0] text-white rounded-md hover:bg-[#0842A0] cursor-pointer"
            >
              Apply
            </button>
            <button
              type="button"
              onClick={() => setShowLinkPopover(false)}
              className="px-2 py-1.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
          </form>
        )}

        {/* Formatting Toolbar (Gmail A̲ bar) */}
        {showFormattingBar && (
          <div className="px-4 py-1.5 border-t border-slate-200/80 bg-white flex items-center gap-1 text-slate-700 shrink-0 overflow-x-auto">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                execEditorCommand('bold');
              }}
              className="p-1.5 rounded hover:bg-slate-100 cursor-pointer"
              title="Bold"
              aria-label="Bold"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                execEditorCommand('italic');
              }}
              className="p-1.5 rounded hover:bg-slate-100 cursor-pointer"
              title="Italic"
              aria-label="Italic"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                execEditorCommand('underline');
              }}
              className="p-1.5 rounded hover:bg-slate-100 cursor-pointer"
              title="Underline"
              aria-label="Underline"
            >
              <Underline className="w-3.5 h-3.5" />
            </button>
            <span className="w-px h-4 bg-slate-200 mx-1" aria-hidden="true" />
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                execEditorCommand('insertUnorderedList');
              }}
              className="p-1.5 rounded hover:bg-slate-100 cursor-pointer"
              title="Bulleted list"
              aria-label="Bulleted list"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                execEditorCommand('insertOrderedList');
              }}
              className="p-1.5 rounded hover:bg-slate-100 cursor-pointer"
              title="Numbered list"
              aria-label="Numbered list"
            >
              <ListOrdered className="w-3.5 h-3.5" />
            </button>
            <span className="w-px h-4 bg-slate-200 mx-1" aria-hidden="true" />
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                execEditorCommand('removeFormat');
              }}
              className="p-1.5 rounded hover:bg-slate-100 cursor-pointer"
              title="Clear formatting"
              aria-label="Clear formatting"
            >
              <RemoveFormatting className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Status / Error Banner */}
        {(errorMsg || successMsg) && (
          <div
            className={`px-4 py-2 text-xs font-medium flex items-center gap-2 border-t shrink-0 ${
              errorMsg
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
            }`}
          >
            {errorMsg ? (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            )}
            <span className="truncate">{errorMsg || successMsg}</span>
          </div>
        )}

        {/* Gmail Bottom Action Footer */}
        <div className="px-4 py-3 border-t border-slate-200/80 bg-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleSend}
              disabled={isSending}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#0B57D0] hover:bg-[#0842A0] active:scale-[0.99] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSending ? 'Sending...' : 'Send'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowFormattingBar((prev) => !prev)}
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                showFormattingBar
                  ? 'bg-slate-200/80 text-slate-900'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
              title="Formatting options"
              aria-label="Toggle formatting toolbar"
            >
              <span className="text-xs font-serif font-bold underline leading-none px-0.5">A</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 rounded-full text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Attach files (max 15MB)"
              aria-label="Attach files"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleAttachFiles}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => setShowLinkPopover((prev) => !prev)}
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                showLinkPopover
                  ? 'bg-slate-200/80 text-slate-900'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
              title="Insert link"
              aria-label="Insert link"
            >
              <Link2 className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            title="Discard draft"
            aria-label="Discard draft"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
