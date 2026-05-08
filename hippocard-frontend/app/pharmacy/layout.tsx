import "./globals.css";

export const metadata = {
  title: "HippoCard - Pharmacy",
  description: "Pharmacy dashboard for managing prescriptions",
};

export default function PharmacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}  