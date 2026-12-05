"use client";

import { CONTACT_EMAIL } from "@/lib/config";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { legal } from "@/lib/constants/legalEn";

export default function TermsOfServicePage() {
  const L = legal.terms;

  return (
    <main className="min-h-screen to-[#1E3A5F] py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center mb-8">
          <Link
            href="/register"
            className="flex items-center text-white hover:text-blue-400 transition-colors mr-4"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            {legal.backToRegister}
          </Link>
          <h1 className="text-3xl font-bold text-white">{legal.termsOfServiceTitle}</h1>
        </div>

        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8 shadow-2xl">
          <div className="text-white space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-4">{legal.termsOfServiceTitle}</h2>
              <p className="text-gray-300 mb-4">
                {legal.lastUpdated}: {new Date().toLocaleDateString("en-US")}
              </p>
            </div>

            <section>
              <h3 className="text-xl font-semibold mb-3">1. {L.section1Title}</h3>
              <p className="text-gray-300 leading-relaxed">{L.section1Content}</p>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">2. {L.section2Title}</h3>
              <p className="text-gray-300 leading-relaxed">{L.section2Content}</p>
              <ul className="list-disc list-inside text-gray-300 mt-2 space-y-1">
                {L.section2Items.map((item: string, index: number) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">3. {L.section3Title}</h3>
              <p className="text-gray-300 leading-relaxed">{L.section3Content}</p>
              <ul className="list-disc list-inside text-gray-300 mt-2 space-y-1">
                {L.section3Items.map((item: string, index: number) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">4. {L.section4Title}</h3>
              <p className="text-gray-300 leading-relaxed">{L.section4Content}</p>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">5. {L.section5Title}</h3>
              <p className="text-gray-300 leading-relaxed">{L.section5Content}</p>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">6. {L.section6Title}</h3>
              <p className="text-gray-300 leading-relaxed">{L.section6Content}</p>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">7. {L.section7Title}</h3>
              <p className="text-gray-300 leading-relaxed">{L.section7Content}</p>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">8. {L.section8Title}</h3>
              <p className="text-gray-300 leading-relaxed">{L.section8Content}</p>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">9. {L.section9Title}</h3>
              <p className="text-gray-300 leading-relaxed">{L.section9Content}</p>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">10. {L.section10Title}</h3>
              <p className="text-gray-300 leading-relaxed">{L.section10Content}</p>
              <p className="text-gray-300 mt-2">{legal.contactEmail}: {CONTACT_EMAIL}</p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
