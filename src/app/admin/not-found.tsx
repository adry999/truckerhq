import NotFoundContent from "@/components/NotFoundContent";

// The same 404 as the public site, so a disabled admin looks like any unknown URL.
export default function AdminNotFound() {
  return <NotFoundContent />;
}
