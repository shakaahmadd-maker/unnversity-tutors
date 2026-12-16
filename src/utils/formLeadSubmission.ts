import { apiFetch } from '../lib/apiClient';

export const OFFICIAL_WHATSAPP_NUMBER = '19178094906';
export const OFFICIAL_WHATSAPP_DISPLAY = '+1 (917) 809-4906';

export interface PublicFormInquiryPayload {
  formName: string;
  sourcePage?: string;
  studentName?: string;
  studentEmail?: string;
  whatsappNumber?: string;
  subject: string;
  academicLevel?: string;
  deadline?: string;
  query?: string;
}

export interface WhatsAppPrefillParams {
  subject?: string;
  deadline?: string;
  email?: string;
  phone?: string;
  sourcePage?: string;
  formName?: string;
  customMessage?: string;
}

export function getCurrentSourcePath(): string {
  if (typeof window === 'undefined') return '/';
  return window.location.pathname || '/';
}

export function buildWhatsAppPrefillUrl(params: WhatsAppPrefillParams): string {
  const subject = (params.subject || '').trim() || 'University Coursework Support';
  const deadline = (params.deadline || '').trim();
  const email = (params.email || '').trim();
  const phone = (params.phone || '').trim();
  const sourcePage = (params.sourcePage || getCurrentSourcePath()).trim();

  if (params.customMessage && params.customMessage.trim()) {
    return `https://wa.me/${OFFICIAL_WHATSAPP_NUMBER}?text=${encodeURIComponent(params.customMessage.trim())}`;
  }

  const lines: string[] = [
    'Hello University Tutors!',
    `I need assistance with: ${subject}`,
  ];
  if (deadline) lines.push(`Deadline: ${deadline}`);
  if (email) lines.push(`Email: ${email}`);
  if (phone) lines.push(`Phone/WhatsApp: ${phone}`);
  if (sourcePage && sourcePage !== '/') lines.push(`Page: ${sourcePage}`);

  return `https://wa.me/${OFFICIAL_WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export async function submitPublicFormInquiry(
  payload: PublicFormInquiryPayload
): Promise<{ ok: boolean; inquiry?: any; error?: string }> {
  const sourcePage = (payload.sourcePage || getCurrentSourcePath()).trim() || '/';
  const formName = (payload.formName || 'Get Assignment Instantly').trim();

  try {
    const res = await apiFetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formName,
        sourcePage,
        studentName: payload.studentName?.trim() || undefined,
        studentEmail: payload.studentEmail?.trim() || undefined,
        whatsappNumber: payload.whatsappNumber?.trim() || undefined,
        subject: payload.subject?.trim() || `${formName} Inquiry`,
        academicLevel: payload.academicLevel?.trim() || 'University',
        deadline: payload.deadline?.trim() || undefined,
        query:
          payload.query?.trim() ||
          `Submitted via ${formName} (${sourcePage})${payload.deadline ? ` | Deadline: ${payload.deadline.trim()}` : ''}`,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: data?.error || `HTTP ${res.status}` };
    }
    return { ok: true, inquiry: data?.inquiry };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Network error' };
  }
}
