'use client';

interface AppLayoutProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
}

export function AppLayout({ children, sidebar }: AppLayoutProps) {
  return (
    <div className="w-full px-5 lg:px-8 pt-6 pb-12">
      {sidebar ? (
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-9">{children}</div>
          <div className="col-span-12 lg:col-span-3">{sidebar}</div>
        </div>
      ) : (
        children
      )}
    </div>
  );
}
