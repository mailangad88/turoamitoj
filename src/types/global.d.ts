export {};

declare global {
  interface Window {
    // Vercel Web Analytics queue, set up in src/components/Analytics.tsx
    va?: (event: "event" | "beforeSend" | "pageview", properties?: unknown) => void;
  }
}
