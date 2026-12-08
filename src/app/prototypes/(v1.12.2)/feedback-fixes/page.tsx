import { Suspense } from "react";
import ReviewApp from "./ReviewApp";

export const metadata = { title: "v1.12.2 反馈修复 · BuzzVideo" };

export default function Page() {
  return (
    <Suspense>
      <ReviewApp />
    </Suspense>
  );
}
