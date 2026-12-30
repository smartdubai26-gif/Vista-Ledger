import React, { useState } from 'react';
import { Check, Mail, MapPin, Clock } from 'lucide-react';
import { usePageSEO } from '../hooks/usePageSEO';

interface ContactPageProps {
  onNotify: (message: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNotify }) => {
  usePageSEO({
    title: 'Contact Vista Editorial & Partnerships Team | Vista',
    description:
      'Contact the Vista Editorial Team for crypto exchange review updates, OTC liquidity data submissions, press inquiries, or referral partnership requests.',
    path: '/contact',
    type: 'website',
  });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Editorial Inquiry');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || message.trim().length < 10) {
      setError('Please complete your name, a valid email address, and a brief message (at least 10 characters).');
      return;
    }
    setError('');
    setSubmitted(true);
    onNotify('Your message has been sent to the Vista Editorial Team.');
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-600">
          Contact Vista
        </p>
        <h1 className="mt-3 font-serif text-3xl sm:text-5xl font-bold text-slate-950 tracking-tight">
          Speak with Our Editorial &amp; Partnerships Team
        </h1>
        <p className="mt-4 text-base text-slate-600 leading-relaxed">
          Reach out for review corrections, OTC liquidity data submissions,
          press inquiries, or verified referral partner requests.
        </p>
      </header>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Form */}
        <div className="lg:col-span-7 rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
          {submitted ? (
            <div className="py-8 text-center max-w-md mx-auto">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-emerald-100 text-emerald-700">
                <Check size={22} strokeWidth={2.5} />
              </span>
              <h2 className="mt-4 font-serif text-2xl font-semibold text-slate-950">
                Message Received
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Thank you, {name}. Our {topic.toLowerCase()} desk reviews every
                note and typically replies to{' '}
                <strong className="text-slate-900">{email}</strong> within one
                business day.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="mt-6 px-4 py-2 rounded-md border border-slate-300 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                Send another inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jordan Patel"
                    className="w-full h-11 px-3.5 rounded-md border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Work Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jordan@firm.com"
                    className="w-full h-11 px-3.5 rounded-md border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-topic"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Department
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-md border border-slate-300 text-sm text-slate-900 bg-white focus:border-blue-600 focus:outline-none"
                >
                  <option>Editorial Inquiry</option>
                  <option>Exchange Review Update</option>
                  <option>Affiliate &amp; Referral Partnerships</option>
                  <option>Press &amp; Media</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share context on your inquiry, updated fee schedules, or referral offer terms..."
                  className="w-full p-3.5 rounded-md border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none resize-y"
                />
              </div>

              {error && <p className="text-sm text-rose-600">{error}</p>}

              <button
                type="submit"
                className="h-11 px-6 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Send Message
              </button>
            </form>
          )}
        </div>

        {/* Desk Info */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 space-y-5">
            <h2 className="text-base font-semibold text-slate-900">
              Editorial Desks
            </h2>

            <div className="flex items-start gap-3 text-sm">
              <Mail size={16} className="text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Direct Email</p>
                <p className="text-slate-600">editorial@vista-insights.example</p>
                <p className="text-slate-600">partners@vista-insights.example</p>
              </div>
            </div>

            <div className="flex items-start gap-3 text-sm">
              <MapPin size={16} className="text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Bureaus</p>
                <p className="text-slate-600">
                  London · New York · Singapore
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 text-sm">
              <Clock size={16} className="text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Response Window</p>
                <p className="text-slate-600">
                  Monday – Friday, within 24 hours
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <h3 className="text-sm font-semibold text-slate-900">
              Submitting Fee Updates
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Exchange product teams may submit updated spreads, minimum block
              thresholds, or proof-of-reserves documentation for inclusion in
              our next quarterly benchmark refresh.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
};
