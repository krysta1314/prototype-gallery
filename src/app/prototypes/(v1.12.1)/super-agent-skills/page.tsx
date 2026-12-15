import SkillsApp from "./App";

export const metadata = { title: "v1.12.1 Super Agent · Skills · BuzzVideo" };

export default function Page() {
  return (
    <div className="h-screen min-h-[800px] w-screen min-w-[1280px] overflow-auto">
      <SkillsApp />
    </div>
  );
}
