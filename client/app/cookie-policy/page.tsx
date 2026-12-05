"use client";

import { CONTACT_EMAIL } from "@/lib/config";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { legal } from "@/lib/constants/legalEn";

export default function CookiePolicyPage() {
  const C = legal.cookies;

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
          <h1 className="text-3xl font-bold text-white">{legal.cookiePolicyTitle}</h1>
        </div>

        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8 shadow-2xl">
          <div className="text-white space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-4">{legal.cookiePolicyTitle}</h2>
              <p className="text-gray-300 mb-4">
                {legal.lastUpdated}: {new Date().toLocaleDateString("en-US")}
              </p>
            </div>

            <section>
              <h3 className="text-xl font-semibold mb-3">1. {C.section1Title}</h3>
              <p className="text-gray-300 leading-relaxed">{C.section1Content}</p>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">2. {C.section2Title}</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="text-lg font-medium mb-2 text-blue-300">{C.essentialCookies}</h4>
                  <p className="text-gray-300 leading-relaxed">{C.essentialContent}</p>
                  <ul className="list-disc list-inside text-gray-300 mt-2 space-y-1">
                    {C.essentialItems.map((item: string, i: number) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-lg font-medium mb-2 text-green-300">{C.performanceCookies}</h4>
                  <p className="text-gray-300 leading-relaxed">{C.performanceContent}</p>
                  <ul className="list-disc list-inside text-gray-300 mt-2 space-y-1">
                    {C.performanceItems.map((item: string, i: number) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-lg font-medium mb-2 text-purple-300">{C.functionalCookies}</h4>
                  <p className="text-gray-300 leading-relaxed">{C.functionalContent}</p>
                  <ul className="list-disc list-inside text-gray-300 mt-2 space-y-1">
                    {C.functionalItems.map((item: string, i: number) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">3. {C.section3Title}</h3>
              <p className="text-gray-300 leading-relaxed">{C.section3Content}</p>
              <ul className="list-disc list-inside text-gray-300 mt-2 space-y-1">
                {C.section3Items.map((item: string, i: number) => {
                  const [label, rest] = item.split(":");
                  return (
                    <li key={i}>
                      <strong>{label}:</strong> {rest}
                    </li>
                  );
                })}
              </ul>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">4. {C.section4Title}</h3>
              <p className="text-gray-300 leading-relaxed">{C.section4Content}</p>
              <div className="mt-4 space-y-3">
                <div>
                  <h4 className="text-lg font-medium mb-2">{C.browserSettings}</h4>
                  <p className="text-gray-300 leading-relaxed">{C.browserContent}</p>
                </div>
                <div>
                  <h4 className="text-lg font-medium mb-2">{C.appSettings}</h4>
                  <p className="text-gray-300 leading-relaxed">{C.appContent}</p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">5. {C.section5Title}</h3>
              <div className="space-y-3">
                <div>
                  <h4 className="text-lg font-medium mb-2">{C.sessionCookies}</h4>
                  <p className="text-gray-300 leading-relaxed">{C.sessionContent}</p>
                </div>
                <div>
                  <h4 className="text-lg font-medium mb-2">{C.persistentCookies}</h4>
                  <p className="text-gray-300 leading-relaxed">{C.persistentContent}</p>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">6. {C.section6Title}</h3>
              <p className="text-gray-300 leading-relaxed">{C.section6Content}</p>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">7. {C.section7Title}</h3>
              <p className="text-gray-300 leading-relaxed">{C.section7Content}</p>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">8. {C.section8Title}</h3>
              <p className="text-gray-300 leading-relaxed">{C.section8Content}</p>
              <p className="text-gray-300 mt-2">{legal.contactEmail}: {CONTACT_EMAIL}</p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
