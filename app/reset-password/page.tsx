import type { Metadata } from "next";
import ResetForm from "./ResetForm";

export const metadata: Metadata = { title: "새 비밀번호 | 다산교회", robots: { index: false } };

export default function ResetPasswordPage() {
  return <ResetForm />;
}
