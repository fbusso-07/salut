import { redirect } from "next/navigation";

// My gifts moved into the account area.
export default function MyGiftsRedirect() {
  redirect("/account/gifts");
}
