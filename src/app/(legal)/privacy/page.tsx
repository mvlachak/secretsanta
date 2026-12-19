import type { Metadata } from "next";
import { LegalDetail } from "@/components/legal-blank";
import { formatDay } from "@/lib/dates";
import { legal } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Secret Santa stores, who can see it, and how to delete it.",
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <>
      <h1>Privacy</h1>
      <p>Last updated {formatDay(legal.lastUpdated)}. This app is run by <LegalDetail field="entity" />.</p>
      <h2>What we store</h2>
      <ul>
        <li>Your name and email address. If you use a password, we store a scrambled version that can&apos;t be read back.</li>
        <li>If you use Google, the basic profile it shares: your name, email address and picture link, plus the keys Google issues for signing you in.</li>
        <li>The groups you start or join, your wish lists, couples the organiser keeps apart, and who drew whom.</li>
        <li>The devices you&apos;re signed in on, with their browser type and internet address, and counts of recent requests from each address to block password guessing.</li>
        <li>A log of actions such as &quot;joined a group&quot;. It never says who drew whom.</li>
      </ul>
      <h2>Who can see it</h2>
      <ul>
        <li>People in your group see your name and whether you&apos;ve written a wish list.</li>
        <li>Only the person who draws you sees what&apos;s on your wish list.</li>
        <li>The app shows your match to you alone, including when someone else organises the group.</li>
        <li>Anyone with an invite link sees the group&apos;s name, budget and date, and the organiser&apos;s name.</li>
        <li>The person who runs the app can see the action log with names. They could also look inside the database, which includes wish lists and matches.</li>
      </ul>
      <h2>Who helps us run it</h2>
      <p>Vercel runs the website and Cloudflare holds the database. If you choose to sign in with Google, Google knows you did.</p>
      <h2>Cookies</h2>
      <p>We set cookies to sign you in and keep you signed in. There are no ads, no tracking and no analytics, so there&apos;s no cookie banner.</p>
      <h2>Your choices</h2>
      <ul>
        <li>Change your name in Settings, and your wish lists in each group.</li>
        <li>Download your data from Settings, under Account.</li>
        <li>Delete your account in the same place. Your account and wish lists go straight away. Log entries stay, without your name.</li>
      </ul>
      <h2>Questions</h2>
      <p>Write to <LegalDetail field="contactEmail" />.</p>
    </>
  );
}
