import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Privacy — Salut" };

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy">
      <h2>What we collect</h2>
      <ul>
        <li>If you sign in with Google: your name, email address and profile picture.</li>
        <li>If you chip in for a gift: the name, email and message you type, and the amount you give.</li>
        <li>Photos that venues or organizers upload.</li>
      </ul>
      <h2>How we use it</h2>
      <p>Only to run the group gift: show the gift page, tell the organizer who has paid, issue the voucher and send reminders. We never sell your data.</p>
      <h2>Who sees what</h2>
      <p>Each person&apos;s amount is private: only the organizer of that gift can see it. Venues only see the bookings for their own experiences. Card details are handled by Stripe and never reach Salut.</p>
      <h2>Your choices</h2>
      <p>You can ask us to delete your account and data at any time.</p>
    </LegalPage>
  );
}
