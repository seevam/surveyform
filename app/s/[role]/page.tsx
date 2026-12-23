import { notFound } from "next/navigation";
import { Survey } from "@/components/Survey";
import { ROLES, isRole } from "@/lib/surveys";

export const dynamicParams = false;
export const generateStaticParams = () => ROLES.map((role) => ({ role }));

export default async function Page({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  if (!isRole(role)) notFound();
  return <Survey role={role} />;
}
