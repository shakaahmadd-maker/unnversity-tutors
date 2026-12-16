import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ClipboardList,
  RefreshCw,
  Search,
  Download,
  Mail,
  Phone,
  Globe,
  Clock,
  CheckCircle2,
  Trash2,
  Eye,
  X,
  Copy,
  Check,
  MessageCircle,
  AlertCircle,
  Filter,
} from 'lucide-react';
import { apiFetch, getFriendlyErrorMessage } from '../lib/apiClient';
import { OFFICIAL_WHATSAPP_DISPLAY } from '../utils/formLeadSubmission';

export interface FormSubmissionRecord {
  id: string;
  studentName: string;
  studentEmail: string;
  whatsappNumber?: string | null;
  subject: string;
  academicLevel?: string | null;
  deadline?: string | null;
  query: string;
  cleanQuery?: string;
  formName: string;
  sourcePage: string;
  status: string;
  createdAt: string;
}

interface AdminFormSubmissionsPanelProps {
  onCountChange?: (counts: { total: number; newCount: number }) => void;
}

const STATUS_OPTIONS = [
  { value: 'new', label: 'New', badgeClass: 'bg-orange-100 text-orange-800 border-orange-200' },
  { value: 'in_review', label: 'In Review', badgeClass: 'bg-blue-100 text-blue-800 border-blue-200' },
  { value: 'quoted', label: 'Quoted', badgeClass: 'bg-amber-100 text-amber-800 border-amber-200' },
  { value: 'converted', label: 'Converted', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { value: 'closed', label: 'Closed', badgeClass: 'bg-slate-100 text-slate-700 border-slate-200' },
] as const;

function getStatusBadgeClass(status: string): string {
  const found = STATUS_OPTIONS.find((s) => s.value === String(status || 'new').toLowerCase());
  return found ? found.badgeClass : 'bg-slate-100 text-slate-700 border-slate-200';
}

function getFormBadgeClass(formName: string): string {
  const lower = String(formName || '').toLowerCase();
  if (lower.includes('get assignment instantly')) {
    return 'bg-orange-50 text-orange-800 border-orange-200';
  }
  if (lower.includes('whatsapp')) {
    return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  }
  if (lower.includes('quote')) {
    return 'bg-amber-50 text-amber-800 border-amber-200';
  }
  if (lower.includes('contact')) {
    return 'bg-blue-50 text-blue-800 border-blue-200';
  }
  if (lower.includes('service')) {
    return 'bg-indigo-50 text-indigo-800 border-indigo-200';
  }
  return 'bg-slate-100 text-slate-800 border-slate-200';
}

function formatDateTime(iso: string): string {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function toWaDigits(raw?: string | null): string {
  if (!raw) return '';
  return String(raw).replace(/[^\d]/g, '');
}

export default function AdminFormSubmissionsPanel({ onCountChange }: AdminFormSubmissionsPanelProps) {
  const [records, setRecords] = useState<FormSubmissionRecord[]>([]);
  const [formCounts, setFormCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedFormFilter, setSelectedFormFilter] = useState<string>('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [detailRecord, setDetailRecord] = useState<FormSubmissionRecord | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadSubmissions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch('/api/inquiries?limit=500', { credentials: 'include' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status} loading form submissions`);
      }
      const list = Array.isArray(data.inquiries) ? (data.inquiries as FormSubmissionRecord[]) : [];
      setRecords(list);
      setFormCounts(data.formCounts && typeof data.formCounts === 'object' ? data.formCounts : {});
      if (onCountChange) {
        const newCount = list.filter((r) => String(r.status || 'new').toLowerCase() === 'new').length;
        onCountChange({ total: list.length, newCount });
      }
    } catch (err: any) {
      setError(getFriendlyErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [onCountChange]);

  useEffect(() => {
    void loadSubmissions();
  }, [loadSubmissions]);

  const handleCopy = (key: string, text: string) => {
    if (!text) return;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleStatusChange = async (id: string, nextStatus: string) => {
    setUpdatingId(id);
    setBanner(null);
    try {
      const res = await apiFetch(`/api/inquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to update status');
      }
      setRecords((prev) => {
        const updated = prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r));
        if (onCountChange) {
          const newCount = updated.filter((r) => String(r.status || 'new').toLowerCase() === 'new').length;
          onCountChange({ total: updated.length, newCount });
        }
        return updated;
      });
      if (detailRecord?.id === id) {
        setDetailRecord((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
      setBanner({ type: 'success', text: `Updated submission status to "${nextStatus.replace('_', ' ')}".` });
    } catch (err: any) {
      setBanner({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setBanner(null);
    try {
      const res = await apiFetch(`/api/inquiries/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to delete submission');
      }
      setRecords((prev) => {
        const remaining = prev.filter((r) => r.id !== id);
        const nextFormCounts: Record<string, number> = {};
        for (const item of remaining) {
          nextFormCounts[item.formName] = (nextFormCounts[item.formName] || 0) + 1;
        }
        setFormCounts(nextFormCounts);
        if (onCountChange) {
          const newCount = remaining.filter((r) => String(r.status || 'new').toLowerCase() === 'new').length;
          onCountChange({ total: remaining.length, newCount });
        }
        return remaining;
      });
      if (detailRecord?.id === id) setDetailRecord(null);
      setConfirmDeleteId(null);
      setBanner({ type: 'success', text: 'Form submission deleted.' });
    } catch (err: any) {
      setBanner({ type: 'error', text: getFriendlyErrorMessage(err) });
    } finally {
      setDeletingId(null);
    }
  };

  const availableFormNames = useMemo(() => {
    const names = new Set<string>(['Get Assignment Instantly']);
    for (const key of Object.keys(formCounts)) {
      if (key) names.add(key);
    }
    for (const r of records) {
      if (r.formName) names.add(r.formName);
    }
    return Array.from(names).sort((a, b) => {
      if (a === 'Get Assignment Instantly') return -1;
      if (b === 'Get Assignment Instantly') return 1;
      return (formCounts[b] || 0) - (formCounts[a] || 0) || a.localeCompare(b);
    });
  }, [formCounts, records]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((item) => {
      if (selectedFormFilter !== 'ALL' && item.formName !== selectedFormFilter) {
        return false;
      }
      if (selectedStatusFilter !== 'ALL' && String(item.status || 'new').toLowerCase() !== selectedStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        String(item.formName || '').toLowerCase().includes(q) ||
        String(item.sourcePage || '').toLowerCase().includes(q) ||
        String(item.studentName || '').toLowerCase().includes(q) ||
        String(item.studentEmail || '').toLowerCase().includes(q) ||
        String(item.whatsappNumber || '').toLowerCase().includes(q) ||
        String(item.subject || '').toLowerCase().includes(q) ||
        String(item.deadline || '').toLowerCase().includes(q) ||
        String(item.cleanQuery || item.query || '').toLowerCase().includes(q)
      );
    });
  }, [records, selectedFormFilter, selectedStatusFilter, searchQuery]);

  const instantAssignmentCount = useMemo(
    () => records.filter((r) => String(r.formName || '').toLowerCase() === 'get assignment instantly').length,
    [records]
  );
  const newSubmissionsCount = useMemo(
    () => records.filter((r) => String(r.status || 'new').toLowerCase() === 'new').length,
    [records]
  );
  const convertedOrQuotedCount = useMemo(
    () =>
      records.filter((r) => {
        const s = String(r.status || '').toLowerCase();
        return s === 'quoted' || s === 'converted';
      }).length,
    [records]
  );

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'Form Name',
      'Source Page',
      'Status',
      'Student Name',
      'Email',
      'Phone / WhatsApp',
      'Course / Subject',
      'Deadline',
      'Academic Level',
      'Details',
      'Submitted At',
    ];
    const escapeCell = (val: unknown) => {
      const str = String(val ?? '').replace(/\r?\n/g, ' ');
      return `"${str.replace(/"/g, '""')}"`;
    };
    const rows = filteredRecords.map((r) => [
      r.id,
      r.formName,
      r.sourcePage,
      r.status,
      r.studentName,
      r.studentEmail,
      r.whatsappNumber || '',
      r.subject,
      r.deadline || '',
      r.academicLevel || '',
      r.cleanQuery || r.query,
      r.createdAt,
    ]);
    const csv = [headers.map(escapeCell).join(','), ...rows.map((row) => row.map(escapeCell).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `form-submissions-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div id="admin-form-submissions-panel" className="space-y-6 text-left">
      {/* Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-orange-50 text-orange-700 border border-orange-200 text-[10px] font-bold uppercase tracking-wider">
                <ClipboardList className="w-3.5 h-3.5" />
                Unified Lead Inbox
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                <MessageCircle className="w-3 h-3" />
                WhatsApp Connected: {OFFICIAL_WHATSAPP_DISPLAY}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              All Page Form Submissions
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Collects every submission from <strong className="text-slate-700">Get Assignment Instantly</strong> across Home, University Hubs, Course Pages, Deliverable Subpages, plus Get a Quote, Contact, Service Enquiries &amp; WhatsApp forms.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void loadSubmissions()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredRecords.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5 text-orange-400" />
              <span>Export CSV ({filteredRecords.length})</span>
            </button>
          </div>
        </div>

        {/* KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
              Total Submissions
            </span>
            <span className="text-2xl font-black text-slate-900 tabular-nums mt-1 block">
              {records.length}
            </span>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              Across {Object.keys(formCounts).length || 1} form source(s)
            </span>
          </div>

          <div className="bg-orange-50/70 border border-orange-200/80 rounded-2xl p-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700 block">
              Get Assignment Instantly
            </span>
            <span className="text-2xl font-black text-orange-700 tabular-nums mt-1 block">
              {instantAssignmentCount}
            </span>
            <span className="text-[11px] text-orange-800/80 mt-0.5 block">
              Home, University &amp; Course forms
            </span>
          </div>

          <div className="bg-blue-50/70 border border-blue-200/80 rounded-2xl p-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 block">
              New / Unreviewed
            </span>
            <span className="text-2xl font-black text-blue-800 tabular-nums mt-1 block">
              {newSubmissionsCount}
            </span>
            <span className="text-[11px] text-blue-700/80 mt-0.5 block">
              Awaiting coordinator reply
            </span>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
              Quoted / Converted
            </span>
            <span className="text-2xl font-black text-emerald-800 tabular-nums mt-1 block">
              {convertedOrQuotedCount}
            </span>
            <span className="text-[11px] text-emerald-700/80 mt-0.5 block">
              Active pipeline progress
            </span>
          </div>
        </div>

        {/* Form Name Quick Filters */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter by Form Name</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedFormFilter('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                selectedFormFilter === 'ALL'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              All Forms ({records.length})
            </button>
            {availableFormNames.map((name) => {
              const count = records.filter((r) => r.formName === name).length;
              const isSelected = selectedFormFilter === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setSelectedFormFilter(name)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    isSelected
                      ? 'bg-orange-600 text-white border-orange-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-orange-300 hover:text-orange-700'
                  }`}
                >
                  {name} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Status Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by email, phone, course/subject, form name, or page URL..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:border-orange-500 focus:outline-none"
            />
          </div>
          <select
            aria-label="Filter by status"
            value={selectedStatusFilter}
            onChange={(e) => setSelectedStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:border-orange-500 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {banner && (
          <div
            className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
              banner.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <div className="flex items-center gap-2">
              {banner.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{banner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="p-1 hover:opacity-70 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        {loading && records.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <RefreshCw className="w-6 h-6 text-orange-500 animate-spin mx-auto" />
            <p className="text-xs font-semibold text-slate-500">Loading form submissions...</p>
          </div>
        ) : error ? (
          <div className="p-10 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
            <p className="text-sm font-bold text-slate-900">Unable to load form submissions</p>
            <p className="text-xs text-slate-500">{error}</p>
            <button
              type="button"
              onClick={() => void loadSubmissions()}
              className="px-4 py-2 rounded-xl bg-orange-600 text-white text-xs font-bold hover:bg-orange-700 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <ClipboardList className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">No form submissions found</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Whenever a student submits any <strong>Get Assignment Instantly</strong>, Quote, Contact, Service, or WhatsApp form on any page, the submission appears here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">Form Name &amp; Page</th>
                  <th className="py-3.5 px-4">Student Contact</th>
                  <th className="py-3.5 px-4">Subject &amp; Deadline</th>
                  <th className="py-3.5 px-4">Submitted Details</th>
                  <th className="py-3.5 px-4">Status &amp; Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredRecords.map((item) => {
                  const waDigits = toWaDigits(item.whatsappNumber);
                  const displayEmail =
                    item.studentEmail && !item.studentEmail.endsWith('@phone-lead.local')
                      ? item.studentEmail
                      : '';
                  return (
                    <tr key={item.id} className="hover:bg-orange-50/25 transition-colors align-top">
                      {/* Form Name & Source Page */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-lg border text-[11px] font-extrabold ${getFormBadgeClass(
                            item.formName
                          )}`}
                        >
                          {item.formName}
                        </span>
                        <div className="mt-1.5 flex items-center gap-1 text-[11px] font-mono text-slate-500 max-w-[220px] truncate" title={item.sourcePage}>
                          <Globe className="w-3 h-3 shrink-0 text-slate-400" />
                          <span className="truncate">{item.sourcePage || '/'}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-400">
                          <Clock className="w-3 h-3 shrink-0" />
                          <span>{formatDateTime(item.createdAt)}</span>
                        </div>
                      </td>

                      {/* Student Contact */}
                      <td className="py-4 px-4 min-w-[200px]">
                        <div className="font-bold text-slate-900">{item.studentName || 'Student Inquiry'}</div>
                        {displayEmail && (
                          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-700">
                            <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                            <a href={`mailto:${displayEmail}`} className="hover:text-orange-600 underline truncate max-w-[180px]">
                              {displayEmail}
                            </a>
                            <button
                              type="button"
                              onClick={() => handleCopy(`email-${item.id}`, displayEmail)}
                              className="text-slate-400 hover:text-slate-700 cursor-pointer"
                              title="Copy email"
                            >
                              {copiedKey === `email-${item.id}` ? (
                                <Check className="w-3 h-3 text-emerald-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                        )}
                        {item.whatsappNumber && (
                          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-emerald-800 font-semibold">
                            <Phone className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span>{item.whatsappNumber}</span>
                            {waDigits.length >= 7 && (
                              <a
                                href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                                  `Hello ${item.studentName || ''}, thank you for contacting University Tutors regarding "${item.subject}". How can we assist you today?`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-[10px] font-bold"
                                title="Reply to student on WhatsApp"
                              >
                                <MessageCircle className="w-2.5 h-2.5" />
                                <span>WA</span>
                              </a>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Subject & Deadline */}
                      <td className="py-4 px-4 min-w-[200px] max-w-[260px]">
                        <div className="font-bold text-slate-900 leading-snug">{item.subject}</div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {item.deadline && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                              <Clock className="w-2.5 h-2.5" />
                              {item.deadline}
                            </span>
                          )}
                          {item.academicLevel && (
                            <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-semibold">
                              {item.academicLevel}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Submitted Details */}
                      <td className="py-4 px-4 min-w-[200px] max-w-[280px]">
                        <p className="text-[11px] text-slate-600 line-clamp-3 leading-relaxed">
                          {item.cleanQuery || item.query}
                        </p>
                        <button
                          type="button"
                          onClick={() => setDetailRecord(item)}
                          className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-orange-600 hover:text-orange-700 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Inspect Full Data</span>
                        </button>
                      </td>

                      {/* Status & Actions */}
                      <td className="py-4 px-4 whitespace-nowrap space-y-2">
                        <select
                          aria-label={`Status for ${item.studentName}`}
                          value={String(item.status || 'new').toLowerCase()}
                          disabled={updatingId === item.id}
                          onChange={(e) => void handleStatusChange(item.id, e.target.value)}
                          className={`block w-full px-2.5 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer focus:outline-none ${getStatusBadgeClass(
                            item.status
                          )}`}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>

                        {confirmDeleteId === item.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={deletingId === item.id}
                              onClick={() => void handleDelete(item.id)}
                              className="px-2 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold cursor-pointer"
                            >
                              {deletingId === item.id ? '...' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-red-600 transition cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Full Inspection Modal */}
      {detailRecord && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDetailRecord(null)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span
                  className={`inline-block px-2.5 py-1 rounded-lg border text-[11px] font-extrabold mb-1.5 ${getFormBadgeClass(
                    detailRecord.formName
                  )}`}
                >
                  {detailRecord.formName}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">{detailRecord.subject}</h3>
                <p className="text-xs font-mono text-slate-500 mt-0.5">
                  Page: {detailRecord.sourcePage} &bull; {formatDateTime(detailRecord.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailRecord(null)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Student Name</span>
                <span className="font-bold text-slate-900 mt-0.5 block">{detailRecord.studentName || '—'}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Email</span>
                <span className="font-bold text-slate-900 mt-0.5 block break-all">
                  {detailRecord.studentEmail && !detailRecord.studentEmail.endsWith('@phone-lead.local')
                    ? detailRecord.studentEmail
                    : 'Not provided'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Phone / WhatsApp</span>
                <span className="font-bold text-emerald-800 mt-0.5 block">
                  {detailRecord.whatsappNumber || 'Not provided'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Deadline / Level</span>
                <span className="font-bold text-slate-900 mt-0.5 block">
                  {detailRecord.deadline || 'Not specified'}
                  {detailRecord.academicLevel ? ` · ${detailRecord.academicLevel}` : ''}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                Submitted Form Details
              </span>
              <p className="text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                {detailRecord.cleanQuery || detailRecord.query}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-600">Status:</span>
                <select
                  value={String(detailRecord.status || 'new').toLowerCase()}
                  disabled={updatingId === detailRecord.id}
                  onChange={(e) => void handleStatusChange(detailRecord.id, e.target.value)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${getStatusBadgeClass(
                    detailRecord.status
                  )}`}
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => setDetailRecord(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
