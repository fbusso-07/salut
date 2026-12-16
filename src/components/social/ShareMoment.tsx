import { canShareMomentNow, getMomentForVoucher } from "@/lib/socialData";
import ShareMomentForm from "./ShareMomentForm";

// Shown on the surprise page to the recipient who claimed the gift (the page checks claimState).
// Renders nothing until the experience happened: never before.
export default async function ShareMoment({ token, voucher }: { token: string; voucher: { id: string; status: string; booking_at: string | null } }) {
  if (!canShareMomentNow(voucher)) return null;
  const existing = await getMomentForVoucher(voucher.id);
  return <ShareMomentForm token={token} existing={existing} />;
}
