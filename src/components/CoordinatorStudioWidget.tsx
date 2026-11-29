import { useEffect, useRef } from 'react';
import type { User } from '../types';

export interface UniversityTutorsChatUserPayload {
  name?: string;
  email?: string;
  phone?: string;
}

declare global {
  interface Window {
    UniversityTutorsChatUser?: UniversityTutorsChatUserPayload;
    __COORDINATOR_STUDIO_URL__?: string;
  }
}

const DEFAULT_COORDINATOR_STUDIO_URL = 'https://sara.university-tutors.com';
const WIDGET_SCRIPT_ID = 'coordinator-studio-widget-script';
const WIDGET_BRAND = 'University Tutors';
const WIDGET_AGENT = 'Sara';

function resolveCoordinatorStudioUrl(): string {
  const envUrl =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_COORDINATOR_STUDIO_URL as string | undefined)
      : undefined;
  const runtimeUrl =
    typeof window !== 'undefined' ? window.__COORDINATOR_STUDIO_URL__ : undefined;

  const rawCandidate = (runtimeUrl || envUrl || DEFAULT_COORDINATOR_STUDIO_URL).trim();

  try {
    const parsed = new URL(rawCandidate);
    const isLocalHttp =
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
    if (parsed.protocol !== 'https:' && !isLocalHttp) {
      return DEFAULT_COORDINATOR_STUDIO_URL;
    }
    return parsed.origin;
  } catch {
    return DEFAULT_COORDINATOR_STUDIO_URL;
  }
}

function syncWindowChatUser(currentUser: User | null | undefined): void {
  if (typeof window === 'undefined') return;

  if (!currentUser) {
    if ('UniversityTutorsChatUser' in window) {
      delete window.UniversityTutorsChatUser;
    }
    return;
  }

  const name = typeof currentUser.name === 'string' ? currentUser.name.trim() : '';
  const email = typeof currentUser.email === 'string' ? currentUser.email.trim() : '';
  const phone =
    typeof currentUser.phoneNumber === 'string' ? currentUser.phoneNumber.trim() : '';

  if (!name && !email && !phone) {
    if ('UniversityTutorsChatUser' in window) {
      delete window.UniversityTutorsChatUser;
    }
    return;
  }

  window.UniversityTutorsChatUser = {
    ...(name ? { name } : {}),
    ...(email ? { email } : {}),
    ...(phone ? { phone } : {}),
  };
}

function injectCoordinatorWidgetScriptOnce(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  if (
    document.getElementById(WIDGET_SCRIPT_ID) ||
    document.querySelector('script[data-studio-url][src*="/widget.js"]')
  ) {
    return;
  }

  const studioUrl = resolveCoordinatorStudioUrl();
  const script = document.createElement('script');
  script.id = WIDGET_SCRIPT_ID;
  script.src = `${studioUrl}/widget.js`;
  script.async = true;
  script.defer = true;
  script.setAttribute('data-studio-url', studioUrl);
  script.setAttribute('data-brand', WIDGET_BRAND);
  script.setAttribute('data-agent', WIDGET_AGENT);

  (document.body || document.head).appendChild(script);
}

interface CoordinatorStudioWidgetProps {
  currentUser: User | null;
  isSessionInitialized: boolean;
}

/**
 * Headless client-only loader for the external Coordinator Studio live chat widget (Sara).
 * - Populates window.UniversityTutorsChatUser when a user is signed in before script load.
 * - Injects widget.js asynchronously exactly once across the entire SPA lifecycle.
 * - Renders no wrapper modal or style overrides so widget.js mounts its own bottom-right launcher cleanly.
 */
export default function CoordinatorStudioWidget({
  currentUser,
  isSessionInitialized,
}: CoordinatorStudioWidgetProps) {
  const hasInjectedRef = useRef(false);

  // Keep window.UniversityTutorsChatUser synchronized with current logged-in profile
  useEffect(() => {
    syncWindowChatUser(currentUser);
  }, [currentUser?.id, currentUser?.name, currentUser?.email, currentUser?.phoneNumber]);

  // Inject widget.js once on the client, waiting briefly for session init so logged-in user details pre-fill
  useEffect(() => {
    if (typeof window === 'undefined' || hasInjectedRef.current) return;

    const mountWidget = () => {
      if (hasInjectedRef.current) return;
      hasInjectedRef.current = true;
      syncWindowChatUser(currentUser);
      injectCoordinatorWidgetScriptOnce();
    };

    if (isSessionInitialized || currentUser) {
      mountWidget();
      return;
    }

    // Safety fallback so anonymous visitors still get the widget promptly even if session check is slow
    const fallbackTimer = window.setTimeout(mountWidget, 1500);
    return () => window.clearTimeout(fallbackTimer);
  }, [isSessionInitialized, currentUser]);

  return null;
}
