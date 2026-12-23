import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { SearchOverlay } from '@/components/SearchOverlay';
import { Footer } from '@/components/Footer';
import { usePharmacy } from '@/context/PharmacyContext';

type LegalKind = 'privacy' | 'terms' | 'disclaimer';

export function LegalPage({ kind }: { kind: LegalKind }) {
  const { config } = usePharmacy();

  const content: Record<
    LegalKind,
    { title: string; subtitle: string; sections: { heading: string; body: string }[] }
  > = {
    privacy: {
      title: 'Privacy Policy',
      subtitle: `How ${config.businessName} handles visitor information on this public transparency website.`,
      sections: [
        {
          heading: '1. No Customer Login Required',
          body: 'Public visitors can view pharmacy details, drug licence disclosures, pharmacist information, and medicine availability records without creating an account or signing in.',
        },
        {
          heading: '2. Contact Inquiry Submissions',
          body: 'When you voluntarily submit the general inquiry form, your name, contact detail, subject, and message are stored securely in a restricted administrator inbox solely to respond to your inquiry. Do not submit prescriptions or sensitive medical records through this form.',
        },
        {
          heading: '3. Administrator Authentication',
          body: 'Access to the administrative console is restricted to authorized, verified Google accounts governed by Firebase Authentication and Firestore security rules.',
        },
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      subtitle: `Conditions governing use of the ${config.businessName} digital information portal.`,
      sections: [
        {
          heading: '1. Informational Portal Only',
          body: 'This website provides public regulatory disclosures and general availability information for a retail allopathic pharmacy. It does not offer online medicine sales, e-commerce checkout, home delivery claims, or online prescription dispensing.',
        },
        {
          heading: '2. Provisional & Demonstration Data',
          body: 'Any field labeled DEMO, Provisional, or Pending verification represents prototype information awaiting formal verification against official records. Do not rely on demonstration entries as confirmation of live store inventory.',
        },
        {
          heading: '3. Separate Premises Clarification',
          body: `${config.separateLocationNotice}`,
        },
      ],
    },
    disclaimer: {
      title: 'Medicine Information Disclaimer',
      subtitle: 'Important limitations regarding the medicine directory and healthcare information.',
      sections: [
        {
          heading: '1. No Medical Advice or Diagnosis',
          body: 'Content listed in the medicine directory is strictly informational (brand name, generic salt, category, manufacturer, form, pack size, and stock status). Nothing on this website constitutes medical diagnosis, treatment advice, or dosage recommendation.',
        },
        {
          heading: '2. Prescription & Dispensing Requirements',
          body: 'Always consult a registered medical practitioner before starting, changing, or stopping any medication. Schedule H/H1/X and other regulated medicines are dispensed strictly at the licensed retail pharmacy counter against valid prescriptions where legally required.',
        },
        {
          heading: '3. Stock Verification',
          body: 'Medicine stock can change throughout the business day. Verified inventory updates display an explicit last-updated timestamp; always confirm urgent medicine availability directly at the pharmacy premises.',
        },
      ],
    },
  };

  const doc = content[kind];

  useEffect(() => {
    document.title = `${doc.title} – ${config.businessName}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [doc.title, config.businessName]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFCFB]">
      <Navbar />
      <SearchOverlay />
      <main className="flex-1 max-w-3xl mx-auto w-full px-5 sm:px-8 py-14 md:py-20">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#064E3B] hover:underline mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {config.businessName}
        </Link>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-[#043927] tracking-tight">
          {doc.title}
        </h1>
        <p className="mt-3 text-base text-[#45665B] leading-relaxed">{doc.subtitle}</p>
        <div className="mt-10 divide-y divide-[#DCE7E2] border-y border-[#DCE7E2]">
          {doc.sections.map((s) => (
            <section key={s.heading} className="py-6">
              <h2 className="font-display text-lg font-bold text-[#12352B]">{s.heading}</h2>
              <p className="mt-2 text-sm text-[#45665B] leading-relaxed">{s.body}</p>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
