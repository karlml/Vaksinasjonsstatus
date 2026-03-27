import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Plane, Shield, ArrowRight } from "lucide-react";

export default function VaccinesPage() {
  const t = useTranslations("vaccines");

  return (
    <div className="vaccine-init">
      <div className="vaccine-init__header">
        <span className="section-eyebrow">{t("eyebrow")}</span>
        <h1 className="vaccine-init__title">{t("title")}</h1>
      </div>
      <div className="vaccine-init__cards">
        <Link href="/vaccines/travel" className="vaccine-init-card">
          <div className="vaccine-init-card__icon">
            <Plane size={28} />
          </div>
          <div className="vaccine-init-card__body">
            <h2>{t("travel.title")}</h2>
            <p>{t("travel.description")}</p>
          </div>
          <ArrowRight size={20} className="vaccine-init-card__arrow" />
        </Link>

        <Link href="/vaccines/other" className="vaccine-init-card">
          <div className="vaccine-init-card__icon">
            <Shield size={28} />
          </div>
          <div className="vaccine-init-card__body">
            <h2>{t("other.title")}</h2>
            <p>{t("other.description")}</p>
          </div>
          <ArrowRight size={20} className="vaccine-init-card__arrow" />
        </Link>
      </div>
    </div>
  );
}
