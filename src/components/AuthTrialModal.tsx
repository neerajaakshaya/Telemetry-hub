import React, { useState, useEffect } from 'react';
import { X, Check, Copy, KeyRound, ShieldCheck } from 'lucide-react';
import { AppPage, ModalKind } from '../types';

interface AuthTrialModalProps {
  modalKind: ModalKind;
  onClose: () => void;
  onSwitchKind: (kind: ModalKind) => void;
  onNavigate: (page: AppPage) => void;
}

export const AuthTrialModal: React.FC<AuthTrialModalProps> = ({
  modalKind,
  onClose,
  onSwitchKind,
  onNavigate,
}) => {
  const [email, setEmail] = useState('');
  const [orgName, setOrgName] = useState('');
  const [region, setRegion] = useState('us-east-1');
  const [submittedKey, setSubmittedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setSubmittedKey(null);
    setErrorMsg('');
    setCopied(false);
  }, [modalKind]);

  useEffect(() => {
    if (!modalKind) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalKind, onClose]);

  if (!modalKind) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid work email address.');
      return;
    }
    setErrorMsg('');
    const rand = Math.random().toString(16).slice(2, 14) + Math.random().toString(16).slice(2, 10);
    setSubmittedKey(`th_live_${rand}`);
  };

  const handleCopy = () => {
    if (!submittedKey) return;
    navigator.clipboard.writeText(submittedKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const titles: Record<Exclude<ModalKind, null>, { heading: string; sub: string; cta: string }> = {
    trial: {
      heading: 'Start Your 14-Day Free Trial',
      sub: 'Provision an isolated ingestion cluster and OTLP key in seconds. No credit card required.',
      cta: 'Provision Cluster Key',
    },
    signin: {
      heading: 'Sign in to Telemetry Hub',
      sub: 'Access your organization workspaces, live trace explorer, and ingestion tokens.',
      cta: 'Continue to Workspace',
    },
    enterprise: {
      heading: 'Request Enterprise VPC Architecture',
      sub: 'Connect with a staff SRE architect for dedicated VPC peering, HIPAA/FedRAMP BAA, and custom volume tiers.',
      cta: 'Submit Architecture Inquiry',
    },
  };

  const meta = titles[modalKind];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="w-full max-w-md rounded-xl bg-surface-container-low border border-outline-variant/40 shadow-2xl p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 w-9 h-9 rounded-md flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {!submittedKey ? (
          <>
            <div className="mb-5 pr-8">
              <p className="font-mono text-xs text-primary mb-1.5">
                {modalKind === 'signin' ? 'Workspace Access' : modalKind === 'enterprise' ? 'Dedicated Infrastructure' : '14-Day Full Access'}
              </p>
              <h2 id="modal-title" className="font-display text-xl font-semibold text-on-surface">
                {meta.heading}
              </h2>
              <p className="text-sm text-on-surface-variant mt-1.5 leading-relaxed">
                {meta.sub}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="modal-email" className="block text-xs font-medium text-on-surface-variant mb-1.5">
                  Work Email
                </label>
                <input
                  id="modal-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  required
                  className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-lg px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                />
              </div>

              {modalKind !== 'signin' && (
                <div>
                  <label htmlFor="modal-org" className="block text-xs font-medium text-on-surface-variant mb-1.5">
                    Organization / Cluster Name
                  </label>
                  <input
                    id="modal-org"
                    type="text"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder="acme-prod-cluster"
                    className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-lg px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                  />
                </div>
              )}

              {modalKind === 'trial' && (
                <div>
                  <label htmlFor="modal-region" className="block text-xs font-medium text-on-surface-variant mb-1.5">
                    Primary Ingest Region
                  </label>
                  <select
                    id="modal-region"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-lg px-3.5 py-2.5 text-sm font-mono text-on-surface focus:outline-none focus:border-primary"
                  >
                    <option value="us-east-1">us-east-1 (N. Virginia · 0.9ms)</option>
                    <option value="eu-central-1">eu-central-1 (Frankfurt · GDPR)</option>
                    <option value="ap-northeast-1">ap-northeast-1 (Tokyo)</option>
                  </select>
                </div>
              )}

              {errorMsg && (
                <p className="text-xs text-error" role="alert">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-inverse-primary via-primary-container to-primary text-on-primary text-sm font-semibold shadow-lg hover:shadow-[0_0_24px_rgba(208,188,255,0.45)] transition-all cursor-pointer"
              >
                {meta.cta}
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-outline-variant/25 flex items-center justify-between text-xs text-outline">
              {modalKind === 'signin' ? (
                <>
                  <span>New to Telemetry Hub?</span>
                  <button
                    type="button"
                    onClick={() => onSwitchKind('trial')}
                    className="text-primary hover:underline cursor-pointer"
                  >
                    Start Free Trial
                  </button>
                </>
              ) : (
                <>
                  <span>Already have a cluster?</span>
                  <button
                    type="button"
                    onClick={() => onSwitchKind('signin')}
                    className="text-primary hover:underline cursor-pointer"
                  >
                    Sign in
                  </button>
                </>
              )}
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div className="w-11 h-11 rounded-lg bg-tertiary/15 text-tertiary flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 id="modal-title" className="font-display text-xl font-semibold text-on-surface">
                {modalKind === 'enterprise'
                  ? 'Architecture Request Logged'
                  : modalKind === 'signin'
                  ? 'Workspace Session Ready'
                  : 'Cluster Provisioned Successfully'}
              </h2>
              <p className="text-sm text-on-surface-variant mt-1">
                {modalKind === 'enterprise'
                  ? `Our infrastructure team will reach out to ${email} with dedicated VPC deployment blueprints.`
                  : `Your OTLP ingestion endpoint in ${region} is active for ${orgName || email}.`}
              </p>
            </div>

            {modalKind !== 'enterprise' && (
              <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs text-outline font-mono">
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-tertiary" />
                    Ingestion Token
                  </span>
                  <span>{region}</span>
                </div>
                <div className="flex items-center justify-between gap-2 bg-surface-container px-3 py-2 rounded font-mono text-xs text-secondary">
                  <span className="truncate">{submittedKey}</span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-surface-container-high text-on-surface hover:bg-primary hover:text-on-primary transition-colors shrink-0 cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('live-demo');
                }}
                className="flex-1 py-2.5 px-4 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-xs font-semibold transition-colors cursor-pointer"
              >
                Open Live Sandbox
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('documentation');
                }}
                className="flex-1 py-2.5 px-4 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-fixed transition-colors cursor-pointer"
              >
                View Quickstart Docs
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
