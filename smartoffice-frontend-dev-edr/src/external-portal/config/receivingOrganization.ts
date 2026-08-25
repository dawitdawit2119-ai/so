/**
 * Default receiving organization for external-portal / complaint submissions.
 *
 * Change `unitKey` and `unitId` here when routing complaints to a different unit.
 * `unitKey` should match the unit key from your organization API.
 */
export const EXTERNAL_PORTAL_RECEIVING_UNIT = {
  unitKey: "adwa_victory_vemorial_museum",
  unitId: "8524ba74-6df6-4632-9515-7903cc93c229",
  name: {
    am: "የዓድዋ ድል መታሰቢያ ሙዚየም",
    en: "Adwa Victory Memorial Museum",
  },
} as const;

export function resolveExternalPortalReceivingUnitIds(): string[] {
  return [EXTERNAL_PORTAL_RECEIVING_UNIT.unitId];
}

export function getExternalPortalReceivingUnitName(language = "en"): string {
  if (language === "am") {
    return EXTERNAL_PORTAL_RECEIVING_UNIT.name.am;
  }
  return EXTERNAL_PORTAL_RECEIVING_UNIT.name.en;
}
