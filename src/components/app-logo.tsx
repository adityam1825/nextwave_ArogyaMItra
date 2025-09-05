import { HeartPulse } from 'lucide-react';

export function AppLogo() {
  return (
    <div className="flex items-center gap-2 px-2" aria-label="ArogyaMitra AI Lite">
      <HeartPulse className="h-7 w-7 text-primary" />
      <h2 className="text-lg font-bold tracking-tighter">ArogyaMitra AI</h2>
    </div>
  );
}
