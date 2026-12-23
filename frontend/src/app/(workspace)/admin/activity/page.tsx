"use client";
import { ActivityTable } from "@/components/activity-table";
import { useLanguage } from "@/components/language";
import { Heading } from "@/components/ui";

export default function Activity() {
  const { t } = useLanguage();
  return (
    <>
      <Heading title={t("activity")} subtitle={t("activitySubtitle")} />
      <ActivityTable />
    </>
  );
}
