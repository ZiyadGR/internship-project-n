import UserHome from "@/components/user/UserHome";

// "/accueil"  user home. Add ?user=1 to 6 to preview another user.
export default async function AccueilPage({
  searchParams,
}: {
  searchParams: Promise<{ user?: string }>;
}) {
  const { user } = await searchParams;
  return <UserHome userId={Number(user) || undefined} />;
}
