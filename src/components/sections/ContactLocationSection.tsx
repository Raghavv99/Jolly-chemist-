import React, { useState } from 'react';
import { Clock, ExternalLink, Mail, MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { usePharmacy } from '@/context/PharmacyContext';
import { contactInquirySchema, isSafeHttpUrl } from '@/lib/validation';
import { submitContactInquiry } from '@/services/pharmacyService';
import { OG_IMAGE_URL } from '@/config/defaultPharmacy';

export function ContactLocationSection({
  onNotify,
}: {
  onNotify: (tone: 'success' | 'error', message: string) => void;
}) {
  const { config } = usePharmacy();
  const [senderName, setSenderName] = useState('');
  const [senderContact, setSenderContact] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const safeMapsUrl = isSafeHttpUrl(config.googleMapsUrl) ? config.googleMapsUrl : '#';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsed = contactInquirySchema.safeParse({
      senderName,
      senderContact,
      subject,
      message,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Please check the form fields.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactInquiry(parsed.data);
      setSubmitted(true);
      setSenderName('');
      setSenderContact('');
      setSubject('');
      setMessage('');
      onNotify('success', 'Your message has been sent to the pharmacy administration desk.');
    } catch {
      setFormError('Unable to send message right now. Please try again later.');
      onNotify('error', 'Message could not be sent.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold text-[#0D7A5C] tracking-wide mb-2.5">
            05. Contact &amp; Location
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-[#043927] tracking-tight text-balance">
            Find our premises and reach the store desk
          </h2>
          <p className="mt-4 text-base text-[#45665B] leading-relaxed">
            No unverified phone numbers or fabricated map coordinates are published. Verified contact details appear here as soon as confirmed by the pharmacy.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Contact Details + Responsive Location Card */}
          <Reveal className="lg:col-span-6 flex flex-col justify-between gap-6" delay={0.08}>
            <div className="divide-y divide-[#DCE7E2] border-y border-[#DCE7E2]">
              <div className="py-4 flex items-start gap-3.5">
                <MapPin className="w-4 h-4 text-[#0D7A5C] shrink-0 mt-1" />
                <div>
                  <p className="text-xs text-[#648077]">Address {!config.isAddressVerified && '· DEMO Provisional'}</p>
                  <p className="text-sm font-medium text-[#12352B] mt-0.5">
                    {config.addressLine}, {config.city}, {config.state} {config.pinCode}, {config.country}
                  </p>
                </div>
              </div>
              <div className="py-4 flex items-start gap-3.5">
                <Clock className="w-4 h-4 text-[#0D7A5C] shrink-0 mt-1" />
                <div>
                  <p className="text-xs text-[#648077]">Opening hours {!config.isHoursVerified && '· DEMO Provisional'}</p>
                  <p className="text-sm font-medium text-[#12352B] mt-0.5">{config.openingHours}</p>
                </div>
              </div>
              <div className="py-4 flex items-start gap-3.5">
                <Phone className="w-4 h-4 text-[#0D7A5C] shrink-0 mt-1" />
                <div>
                  <p className="text-xs text-[#648077]">Telephone</p>
                  <p className="text-sm font-medium text-[#12352B] mt-0.5">
                    {config.phone && config.isContactVerified
                      ? config.phone
                      : 'Pending verification — not published yet'}
                  </p>
                </div>
              </div>
              <div className="py-4 flex items-start gap-3.5">
                <Mail className="w-4 h-4 text-[#0D7A5C] shrink-0 mt-1" />
                <div>
                  <p className="text-xs text-[#648077]">Email</p>
                  <p className="text-sm font-medium text-[#12352B] mt-0.5">
                    {config.email && config.isContactVerified
                      ? config.email
                      : 'Pending verification — use the inquiry form'}
                  </p>
                </div>
              </div>
            </div>

            {/* Responsive map navigation visual (no fabricated coordinates!) */}
            <div className="relative rounded-2xl overflow-hidden border border-[#DCE7E2] min-h-[220px] flex items-end bg-[#043927]">
              <img
                src={OG_IMAGE_URL}
                alt="Architectural emerald and frosted glass backdrop"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#042F24]/90 via-[#042F24]/45 to-transparent" />
              <div className="relative p-6 w-full flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="text-white">
                  <p className="text-xs text-[#A7F3D0] font-medium">Directions &amp; Navigation</p>
                  <p className="font-display text-lg font-bold mt-1">
                    {config.city}, {config.state} {config.pinCode}
                  </p>
                  <p className="text-xs text-[#D1FAE5]/90 mt-1">
                    Pin coordinates withheld until physically verified. Search opens approximate area.
                  </p>
                </div>
                <a
                  href={safeMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white text-[#064E3B] text-xs font-semibold hover:bg-[#ECFDF5] transition-colors whitespace-nowrap shrink-0"
                >
                  Open Google Maps
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </Reveal>

          {/* Inquiry Form */}
          <Reveal className="lg:col-span-6" delay={0.14}>
            <div className="h-full p-6 sm:p-8 rounded-2xl bg-[#FAFCFB] border border-[#DCE7E2]">
              <h3 className="font-display text-xl font-bold text-[#043927]">
                Send a general inquiry
              </h3>
              <p className="text-sm text-[#45665B] mt-1.5 mb-6">
                For store hours, stock confirmation requests, or compliance feedback. Do not submit prescriptions or personal medical records here.
              </p>

              {submitted ? (
                <div className="py-10 text-center">
                  <div className="w-12 h-12 rounded-xl bg-[#ECFDF5] text-[#065F46] flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <p className="font-display text-lg font-bold text-[#12352B]">
                    Inquiry received
                  </p>
                  <p className="text-sm text-[#45665B] mt-1.5 max-w-sm mx-auto">
                    Your message has been logged privately for the Jolly Chemist administrator to review.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-6 text-sm font-semibold text-[#064E3B] hover:underline"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="inq-name" className="block text-xs font-medium text-[#45665B] mb-1.5">
                        Your name
                      </label>
                      <input
                        id="inq-name"
                        type="text"
                        required
                        maxLength={100}
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        placeholder="Full name"
                        className="w-full h-11 px-3.5 rounded-lg border border-[#DCE7E2] bg-white text-sm text-[#12352B] placeholder:text-[#8CA29A] focus:border-[#0D7A5C] outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="inq-contact" className="block text-xs font-medium text-[#45665B] mb-1.5">
                        Phone or email
                      </label>
                      <input
                        id="inq-contact"
                        type="text"
                        required
                        maxLength={120}
                        value={senderContact}
                        onChange={(e) => setSenderContact(e.target.value)}
                        placeholder="For a reply"
                        className="w-full h-11 px-3.5 rounded-lg border border-[#DCE7E2] bg-white text-sm text-[#12352B] placeholder:text-[#8CA29A] focus:border-[#0D7A5C] outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="inq-subject" className="block text-xs font-medium text-[#45665B] mb-1.5">
                      Subject
                    </label>
                    <input
                      id="inq-subject"
                      type="text"
                      required
                      maxLength={140}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g., Store timing or general question"
                      className="w-full h-11 px-3.5 rounded-lg border border-[#DCE7E2] bg-white text-sm text-[#12352B] placeholder:text-[#8CA29A] focus:border-[#0D7A5C] outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="inq-message" className="block text-xs font-medium text-[#45665B] mb-1.5">
                      Message
                    </label>
                    <textarea
                      id="inq-message"
                      required
                      rows={4}
                      maxLength={1000}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your inquiry (please do not share sensitive health records)..."
                      className="w-full p-3.5 rounded-lg border border-[#DCE7E2] bg-white text-sm text-[#12352B] placeholder:text-[#8CA29A] focus:border-[#0D7A5C] outline-none resize-none"
                    />
                  </div>

                  {formError && (
                    <p role="alert" className="text-xs font-medium text-[#991B1B]">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#064E3B] text-white text-sm font-semibold hover:bg-[#043927] disabled:opacity-60 transition-colors whitespace-nowrap"
                  >
                    <Send className="w-4 h-4" />
                    {submitting ? 'Sending...' : 'Send inquiry'}
                  </button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
