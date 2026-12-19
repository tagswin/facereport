import { cookies, headers } from "next/headers";
import { LANG_COOKIE, isLang, langFromAcceptLanguage, type Lang } from "./i18n";

// Langue de la requête : choix enregistré par le bouton FR/EN, sinon langue du navigateur.
export async function getLang(): Promise<Lang> {
  const saved = (await cookies()).get(LANG_COOKIE)?.value;
  if (isLang(saved)) return saved;
  return langFromAcceptLanguage((await headers()).get("accept-language"));
}
