import { useState } from 'react';
import { UserCheck, UserRound } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { VerificationText } from '@/components/StatusLabel';
import { usePharmacy } from '@/context/PharmacyContext';
import { isSafeHttpUrl } from '@/lib/validation';

export function PharmacistSection() {
  const { pharmacist } = usePharmacy();
  const [photoFailed, setPhotoFailed] = useState(false);

  const isPublished =
    pharmacist.isVerified &&
    pharmacist.fullName.trim().length > 0 &&
    pharmacist.registrationNumber.trim().length > 0;

  const hasPhoto = Boolean(
    pharmacist.photoUrl.trim() && isSafeHttpUrl(pharmacist.photoUrl) && !photoFailed,
  );

  return (
    <section id="pharmacist" className="py-20 md:py-24 bg-white border-b border-[#DCE7E2]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Portrait slot — NEVER shows fake stock doctor photos */}
          <Reveal className="lg:col-span-5">
            <div className="aspect-[4/5] max-w-sm mx-auto lg:mx-0 rounded-3xl overflow-hidden border border-[#DCE7E2] bg-gradient-to-br from-[#F2F7F4] via-white to-[#ECFDF5] flex flex-col items-center justify-center p-8 text-center">
              {hasPhoto && isPublished ? (
                <img
                  src={pharmacist.photoUrl}
                  alt={`Registered pharmacist ${pharmacist.fullName}`}
                  referrerPolicy="no-referrer"
                  onError={() => setPhotoFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <>
                  <div className="w-20 h-20 rounded-2xl bg-white border border-[#DCE7E2] flex items-center justify-center text-[#0D7A5C] mb-5">
                    <UserRound className="w-9 h-9 stroke-[1.5]" />
                  </div>
                  <p className="font-display text-base font-semibold text-[#12352B]">
                    Pharmacist photograph pending verification
                  </p>
                  <p className="text-xs text-[#648077] mt-2 leading-relaxed max-w-[230px]">
                    No placeholder or stock portraits are used. The verified photograph will appear once approved in the Admin Console.
                  </p>
                </>
              )}
            </div>
          </Reveal>

          {/* Details column */}
          <Reveal className="lg:col-span-7" delay={0.1}>
            <p className="text-xs font-semibold text-[#0D7A5C] tracking-wide mb-2.5">
              03. Registered Pharmacist
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-[#043927] tracking-tight text-balance">
              {isPublished
                ? pharmacist.fullName
                : 'Pharmacist information pending verification'}
            </h2>
            <p className="mt-4 text-base text-[#45665B] leading-relaxed max-w-2xl">
              {isPublished
                ? `Appointed registered pharmacist for licensed retail dispensing and patient medicine verification.`
                : pharmacist.notes}
            </p>

            <div className="mt-8 divide-y divide-[#DCE7E2] border-y border-[#DCE7E2]">
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs text-[#648077]">Full name</span>
                <span className="text-sm font-semibold text-[#12352B]">
                  {isPublished ? pharmacist.fullName : 'Pending verification'}
                </span>
              </div>
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs text-[#648077]">Registration number</span>
                <span className="text-sm font-mono tabular-nums font-medium text-[#12352B]">
                  {isPublished ? pharmacist.registrationNumber : 'Pending verification'}
                </span>
              </div>
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs text-[#648077]">Qualification</span>
                <span className="text-sm font-medium text-[#12352B]">
                  {isPublished && pharmacist.qualification
                    ? pharmacist.qualification
                    : 'Pending verification'}
                </span>
              </div>
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs text-[#648077]">Pharmacy Council</span>
                <span className="text-sm font-medium text-[#12352B]">
                  {pharmacist.registrationCouncil || 'Uttar Pradesh Pharmacy Council'}
                </span>
              </div>
              <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs text-[#648077]">Appointment status</span>
                <VerificationText
                  verified={isPublished}
                  label={
                    isPublished
                      ? 'Active & verified'
                      : pharmacist.appointmentStatus === 'vacant'
                        ? 'Position vacant'
                        : 'Pending verification'
                  }
                />
              </div>
            </div>

            {isPublished && (
              <p className="mt-5 text-xs text-[#065F46] inline-flex items-center gap-1.5 font-medium">
                <UserCheck className="w-4 h-4 shrink-0" />
                Verified by pharmacy administrator against registration records.
              </p>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
