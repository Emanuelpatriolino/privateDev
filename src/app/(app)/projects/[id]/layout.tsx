import { ProjectHeader } from "@/components/layout/project-header";

export default function ProjectLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="space-y-6">
      <ProjectHeader />
      {children}
    </div>
  );
}
