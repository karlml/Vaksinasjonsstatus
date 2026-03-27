import { useTranslations } from "next-intl";

export default function OtherVaccinesPage() {
  const t = useTranslations("other_vaccines");

  return (
    <div style={{ padding: "2rem" }}>
      <h1>{t("title")}</h1>
    </div>
  );
}
