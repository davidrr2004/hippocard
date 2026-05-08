import "./globals.css";

export const metadata = {
  title: "HippoCard - Hospital Dashboard",
  description: "Hospital dashboard with emergency access to patient records",
};

export default function HospitalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}  