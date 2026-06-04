import { AppShell } from "@/components/layout/AppShell";
import { ROUTES } from "@/lib/constants";
import { AppLink } from "@/components/ui/AppLink";
interface PlaceholderPageProps {
  title: string;
  description: string;
  showBottomTabs?: boolean;
}

export function PlaceholderPage({
  title,
  description,
  showBottomTabs = true,
}: PlaceholderPageProps) {
  return (
    <AppShell showBottomTabs={showBottomTabs}>
      <div className="flex flex-1 flex-col justify-center gap-4 py-12 text-center">
        <h2 className="text-xl font-extrabold text-primary">{title}</h2>
        <p className="text-sm text-gray-600">{description}</p>
        <AppLink
          href={ROUTES.home}
          className="mx-auto rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-white"
        >
          메인으로 돌아가기
        </AppLink>      </div>
    </AppShell>
  );
}
