import CanvasApp from "../CanvasApp";

export const metadata = { title: "Canvas · BuzzVideo" };

/* 开发原型:整屏画布,没有演示控件;和评审原型用同一份源码 */
export default function Page() {
  return (
    <div className="h-screen min-h-[640px] w-screen overflow-hidden">
      <CanvasApp />
    </div>
  );
}
