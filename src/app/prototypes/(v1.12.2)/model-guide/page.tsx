import { Suspense } from "react";
import Guide from "./Guide";

export const metadata = { title: "#122 模型选择指引 · 全部模型配置表" };

export default function Page() {
  return (
    <Suspense>
      <Guide />
    </Suspense>
  );
}
