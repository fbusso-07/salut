import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Terms — Salut" };

export default function Terms() {
  return (
    <LegalPage title="Terms of use">
      <h2>The service</h2>
      <p>Salut lets a group of friends pay together for an experience or a premium gift. The organizer picks the gift, friends chip in through a shared link, and Salut issues a voucher once the goal is reached.</p>
      <h2>Salut Guarantee</h2>
      <p>If a gift does not happen, everyone who paid gets their money back.</p>
      <h2>Changing a gift</h2>
      <p>The person who receives an experience can change its format at the same venue, or upgrade it by paying the difference.</p>
      <h2>Fair use</h2>
      <p>Do not use Salut for anything illegal or to collect money under false pretenses.</p>
    </LegalPage>
  );
}
