import "./globals.css";

export const metadata = {
  title: "HippoCard - Patient Portal",
  description: "Patient portal for viewing health records and prescriptions",
};

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}  