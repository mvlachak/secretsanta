import type { Metadata } from "next";
import { LegalDetail } from "@/components/legal-blank";
import { formatDay } from "@/lib/dates";
import { legal } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms",
  description: "What you can expect from Secret Santa, and what it expects from you.",
  alternates: { canonical: "/terms" },
  robots: { index: true, follow: true },
};

export default function TermsPage() {
  return (
    <>
      <h1>Terms</h1>
      <p>Last updated {formatDay(legal.lastUpdated)}. This app is run by <LegalDetail field="entity" />.</p>
      <h2>What this is</h2>
      <p>A free app for organising a Secret Santa. It draws names. It doesn&apos;t sell, buy or deliver gifts, and it isn&apos;t responsible for what people give, or don&apos;t.</p>
      <h2>Your account</h2>
      <p>Keep your password to yourself. We can&apos;t reset a forgotten one yet.</p>
      <h2>Playing fair</h2>
      <ul>
        <li>Invite people who&apos;d be happy to hear from you.</li>
        <li>Don&apos;t post anything illegal, hateful, or meant to hurt someone.</li>
        <li>Don&apos;t try to find out other people&apos;s matches or break the app.</li>
      </ul>
      <h2>What you write</h2>
      <p>Your wish lists stay yours. We only use them to show them to the person who draws you.</p>
      <h2>Changes</h2>
      <p>The app is offered as it is. It can change or close, and we can&apos;t promise it will always be available.</p>
      <h2>Law and contact</h2>
      <p>Governing law: <LegalDetail field="jurisdiction" />.</p>
      <p>Questions: <LegalDetail field="contactEmail" />.</p>
    </>
  );
}
