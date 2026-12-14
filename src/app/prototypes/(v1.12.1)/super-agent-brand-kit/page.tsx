import { Suspense } from "react";
import BrandKitApp from "./App";
import ReviewApp from "./ReviewApp";

export const metadata = { title: "v1.12.1 Super Agent · Brand Kit · BuzzVideo" };

/* 默认 = 完整原型(整屏可点的产品);?review=1 = 按旅程分屏的评审版(各状态 + 说明);评审版里 &bare=1 只看单屏画面 */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  if (q.review === "1" || q.j || q.bare)
    return (
      <Suspense>
        <ReviewApp />
      </Suspense>
    );
  return (
    <div className="h-screen min-h-[800px] w-screen min-w-[1420px] overflow-auto">
      <BrandKitApp />
    </div>
  );
}
