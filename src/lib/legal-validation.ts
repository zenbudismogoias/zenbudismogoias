import type {LegalDoc,LegalKind} from "./legal";
export const onboardingKinds=["uso","privacidade","vinculo"] as const;
export function matchesOnboarding(form:FormData,docs:Partial<Record<LegalKind,LegalDoc>>){
 return onboardingKinds.every(k=>docs[k]?.id&&form.get(k+"Version")===docs[k]?.id&&form.get(k)==="yes")&&form.get("adult")==="yes";
}
