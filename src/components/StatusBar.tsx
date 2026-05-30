export function StatusBar() {
  const now = new Date();
  const time = now.toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  return (
    <div className="flex items-center justify-between px-6 pt-3 pb-1 text-[11px] font-medium text-cream/90">
      <span>{time}</span>
      <div className="flex items-center gap-1">
        <SignalIcon />
        <WifiIcon />
        <BatteryIcon />
      </div>
    </div>
  );
}

function SignalIcon() {
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor">
      <rect x="0" y="8" width="3" height="4" rx="0.5" opacity="0.4" />
      <rect x="4" y="5" width="3" height="7" rx="0.5" opacity="0.6" />
      <rect x="8" y="2" width="3" height="10" rx="0.5" opacity="0.8" />
      <rect x="12" y="0" width="3" height="12" rx="0.5" />
    </svg>
  );
}

function WifiIcon() {
  return (
    <svg width="15" height="12" viewBox="0 0 15 12" fill="none" stroke="currentColor" strokeWidth="1.2">
      <path d="M7.5 10.5a1 1 0 100-2 1 1 0 000 2z" fill="currentColor" />
      <path d="M4 7.5a5 5 0 017 0" strokeLinecap="round" />
      <path d="M1.5 5a9 9 0 0112 0" strokeLinecap="round" />
    </svg>
  );
}

function BatteryIcon() {
  return (
    <svg width="22" height="11" viewBox="0 0 22 11" fill="none">
      <rect x="0.5" y="0.5" width="18" height="10" rx="2" stroke="currentColor" strokeOpacity="0.6" />
      <rect x="2" y="2" width="14" height="7" rx="1" fill="currentColor" fillOpacity="0.85" />
      <rect x="19.5" y="3.5" width="2" height="4" rx="0.5" fill="currentColor" fillOpacity="0.5" />
    </svg>
  );
}
