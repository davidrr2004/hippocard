import "./globals.css";

export const metadata = {
  title: "HippoCard - Doctor Dashboard",
  description: "Doctor dashboard for managing patients and prescriptions",
};

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}  