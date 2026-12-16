import { Suspense } from "react";
import ReviewApp from "./ReviewApp";

export const metadata = { title: "v1.14 画布输入框改版 · BuzzVideo" };

export default function Page() {
  return (
    <Suspense>
      <ReviewApp />
    </Suspense>
  );
}
