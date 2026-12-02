// 成片库已并进素材库(/prototypes/material-library?tab=films)。这个地址保留，直接打开成片分类。
import { redirect } from "next/navigation";

export default function Page() {
  redirect("/prototypes/material-library?tab=films");
}
