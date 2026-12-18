import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Info,
  Mail,
  Phone,
  Send,
} from 'lucide-react';
import type { SiteContent } from '../types/portfolio';
import { isFirebaseConfigured } from '../firebase/config';
import { submitContactMessage } from '../firebase/firestoreService';
import {
  FacebookIcon,
  GitHubIcon,
  InstagramIcon,
  TelegramIcon,
  WhatsAppIcon,
} from './IconResolver';
import { RevealSection } from './RevealSection';

interface ContactSectionProps {
  content: SiteContent;
  accentColor: string;
  animationsEnabled: boolean;
  prefilledSubject?: string;
}

export function ContactSection({
  content,
  accentColor,
  animationsEnabled,
  prefilledSubject = '',
}: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(prefilledSubject);
  const [message, setMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (prefilledSubject) {
      setSubject(prefilledSubject);
    }
  }, [prefilledSubject]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(content.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setStatusMsg({ type: 'error', text: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatusMsg({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    if (trimmedSubject.length < 2) {
      setStatusMsg({ type: 'error', text: 'Please include a short subject.' });
      return;
    }
    if (trimmedMessage.length < 10) {
      setStatusMsg({
        type: 'error',
        text: 'Please write a message of at least 10 characters.',
      });
      return;
    }

    if (!isFirebaseConfigured) {
      setStatusMsg({
        type: 'error',
        text: 'Backend inbox is not configured yet. Please contact directly via Email or WhatsApp.',
      });
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({
        name: trimmedName,
        email: trimmedEmail,
        subject: trimmedSubject,
        message: trimmedMessage,
      });
      setStatusMsg({
        type: 'success',
        text: 'Your message has been saved to Arafat’s Admin Inbox. For urgent replies, feel free to message on WhatsApp or Telegram.',
      });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setStatusMsg({
        type: 'error',
        text: 'Could not save your message right now. Please reach out via Email or WhatsApp below.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const socialItems = [
    {
      label: 'Facebook',
      url: content.facebookUrl,
      icon: <FacebookIcon className="w-5 h-5" />,
    },
    {
      label: 'Instagram',
      url: content.instagramUrl,
      icon: <InstagramIcon className="w-5 h-5" />,
    },
    {
      label: 'Telegram',
      url: content.telegramUrl,
      icon: <TelegramIcon className="w-5 h-5" />,
    },
    {
      label: 'WhatsApp',
      url: content.whatsappUrl,
      icon: <WhatsAppIcon className="w-5 h-5" />,
    },
    {
      label: 'GitHub',
      url: content.githubUrl,
      icon: <GitHubIcon className="w-5 h-5" />,
    },
  ].filter((item) => Boolean(item.url));

  return (
    <section id="contact" className="relative py-20 lg:py-28 z-10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <RevealSection animationsEnabled={animationsEnabled}>
          <div className="mb-12 max-w-2xl">
            <p
              className="text-xs font-mono-tabular tracking-[0.2em] mb-3"
              style={{ color: accentColor }}
            >
              Contact &amp; Connect
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-950 dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Let&apos;s Create Something Amazing Together.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left column: Direct Contact Methods */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              {content.enablePhoneContact && content.phones.length > 0 && (
                <div className="glass-panel rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center"
                      style={{ color: accentColor }}
                    >
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                        Direct Phone
                      </h3>
                      <p className="text-xs text-zinc-400">Tap to call directly</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {content.phones.map((phone) => (
                      <a
                        key={phone}
                        href={`tel:${phone.replace(/\s+/g, '')}`}
                        className="flex items-center justify-between px-4 py-3 rounded-xl bg-black/5 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06] hover:border-white/20 text-sm font-mono-tabular text-slate-900 dark:text-zinc-200 transition-colors"
                      >
                        <span>{phone}</span>
                        <span className="text-xs" style={{ color: accentColor }}>
                          Call
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {content.enableEmailContact && content.email && (
                <div className="glass-panel rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center"
                      style={{ color: accentColor }}
                    >
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                        Email Address
                      </h3>
                      <p className="text-xs text-zinc-400">Open mail app or copy address</p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <a
                      href={`mailto:${content.email}`}
                      className="flex-1 px-4 py-3 rounded-xl bg-black/5 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06] hover:border-white/20 text-sm text-slate-900 dark:text-zinc-200 truncate transition-colors"
                    >
                      {content.email}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-slate-900 dark:text-white transition-colors shrink-0 cursor-pointer"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {content.whatsappUrl && (
                <a
                  href={content.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-panel rounded-2xl p-5 flex items-center justify-between gap-4 hover:border-white/25 transition-all duration-200 hover:-translate-y-0.5"
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-white"
                      style={{ backgroundColor: accentColor }}
                    >
                      <WhatsAppIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-display text-base font-semibold text-slate-950 dark:text-white">
                        WhatsApp Direct Chat
                      </p>
                      <p className="text-xs text-zinc-400">
                        Start a direct conversation instantly
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold" style={{ color: accentColor }}>
                    Chat Now
                  </span>
                </a>
              )}
            </div>

            {/* Right column: Validated Contact Form */}
            {content.enableContactForm && (
              <div className="lg:col-span-7">
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="glass-panel rounded-2xl p-6 sm:p-8 h-full flex flex-col justify-between gap-5"
                >
                  <div className="space-y-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                          Send a Message
                        </h3>
                        <p className="text-xs text-zinc-400 mt-1 flex items-center gap-1.5">
                          <Info className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
                          <span>
                            Messages are saved to Arafat&apos;s Admin Inbox. Automated SMTP email forwarding requires external email service setup.
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                        >
                          Your Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          maxLength={120}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Full name"
                          className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/[0.04] border border-slate-300/70 dark:border-white/10 text-sm text-slate-950 dark:text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#EF233C]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                        >
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          maxLength={160}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/[0.04] border border-slate-300/70 dark:border-white/10 text-sm text-slate-950 dark:text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#EF233C]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                      >
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        required
                        maxLength={180}
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Project inquiry, video editing, creative writing..."
                        className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/[0.04] border border-slate-300/70 dark:border-white/10 text-sm text-slate-950 dark:text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#EF233C]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={5}
                        required
                        maxLength={3000}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tell me about your idea or collaboration..."
                        className="w-full px-4 py-3 rounded-xl bg-black/5 dark:bg-white/[0.04] border border-slate-300/70 dark:border-white/10 text-sm text-slate-950 dark:text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#EF233C] resize-y"
                      />
                    </div>

                    {statusMsg && (
                      <div
                        role="status"
                        className={`px-4 py-3 rounded-xl text-xs sm:text-sm border ${
                          statusMsg.type === 'success'
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                            : 'bg-red-500/10 border-red-500/30 text-red-300'
                        }`}
                      >
                        {statusMsg.text}
                      </div>
                    )}
                  </div>

                  <div className="pt-2 flex items-center justify-end">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-60 cursor-pointer"
                      style={{
                        backgroundColor: accentColor,
                        boxShadow: `0 10px 28px -8px ${accentColor}`,
                      }}
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Social Media Section */}
          {content.visibleSections.social &&
            content.enableSocialLinks &&
            socialItems.length > 0 && (
              <div id="social" className="mt-14 glass-panel rounded-2xl p-7 sm:p-9">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
                      Connect Across Social Platforms
                    </h3>
                    <p className="text-sm text-zinc-400 mt-1">
                      Follow updates, creative edits, poetry, and open-source experiments.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {socialItems.map((social) => (
                      <a
                        key={social.label}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit Arafat Hossain on ${social.label}`}
                        className="group inline-flex items-center gap-2.5 px-4 py-3 rounded-xl bg-black/5 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 text-sm font-medium text-slate-900 dark:text-zinc-200 hover:text-white hover:-translate-y-1 transition-all duration-200"
                        onMouseEnter={(e) => {
                          e.currentTarget.style.boxShadow = `0 0 22px -4px ${accentColor}`;
                          e.currentTarget.style.borderColor = accentColor;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.boxShadow = 'none';
                          e.currentTarget.style.borderColor = '';
                        }}
                      >
                        <span style={{ color: accentColor }}>{social.icon}</span>
                        <span>{social.label}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}
        </RevealSection>
      </div>
    </section>
  );
}
