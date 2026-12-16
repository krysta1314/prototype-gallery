import { Suspense } from "react";
import ReviewApp from "./ReviewApp";

export const metadata = { title: "反馈修复 · BuzzVideo" };

export default function Page() {
  return (
    <Suspense>
      <ReviewApp />
    </Suspense>
  );
}
