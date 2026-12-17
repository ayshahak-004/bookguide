import { LanguageToggle } from "./LanguageToggle";
import { MyListLink } from "./MyListLink";

export function TopBar() {
  return (
    <header className="flex items-center justify-between rounded-2xl bg-navy px-5 py-4 text-white shadow-sm">
      <span className="text-lg font-bold">دليل الكتب</span>
      <div className="flex items-center gap-4">
        <MyListLink variant="dark" />
        <LanguageToggle variant="dark" />
      </div>
    </header>
  );
}
