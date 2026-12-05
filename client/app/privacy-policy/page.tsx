"use client";

import { CONTACT_EMAIL } from "@/lib/config";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { legal } from "@/lib/constants/legalEn";

export default function PrivacyPolicyPage() {
  const P = legal.privacy;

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
          <h1 className="text-3xl font-bold text-white">{legal.privacyPolicyTitle}</h1>
        </div>

        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8 shadow-2xl">
          <div className="text-white space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-4">{legal.privacyPolicyTitle}</h2>
              <p className="text-gray-300 mb-4">
                {legal.lastUpdated}: {new Date().toLocaleDateString("en-US")}
              </p>
            </div>

            {[
              { title: P.section1Title, content: P.section1Content, items: P.section1Items },
              { title: P.section2Title, content: P.section2Content, items: P.section2Items },
              { title: P.section3Title, content: P.section3Content, items: P.section3Items },
              { title: P.section4Title, content: P.section4Content, items: P.section4Items },
              { title: P.section5Title, content: P.section5Content, items: P.section5Items },
            ].map((sec, i) => (
              <section key={i}>
                <h3 className="text-xl font-semibold mb-3">
                  {i + 1}. {sec.title}
                </h3>
                <p className="text-gray-300 leading-relaxed">{sec.content}</p>
                {sec.items && (
                  <ul className="list-disc list-inside text-gray-300 mt-2 space-y-1">
                    {sec.items.map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <section>
              <h3 className="text-xl font-semibold mb-3">6. {P.section6Title}</h3>
              <p className="text-gray-300 leading-relaxed">{P.section6Content}</p>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">7. {P.section7Title}</h3>
              <p className="text-gray-300 leading-relaxed">{P.section7Content}</p>
              <p className="text-gray-300 mt-2">{legal.contactEmail}: {CONTACT_EMAIL}</p>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">8. {P.section8Title}</h3>
              <p className="text-gray-300 leading-relaxed">{P.section8Content}</p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
