export type ObservationRetentionSettings = {
  eventMetadataDays: number;
  violationFrameDays: number;
};

export const defaultObservationRetentionSettings: ObservationRetentionSettings = {
  eventMetadataDays: 365,
  violationFrameDays: 30,
};

export function isObservationRetentionSettings(value: unknown): value is ObservationRetentionSettings {
  if (!value || typeof value !== "object") return false;
  const settings = value as Partial<ObservationRetentionSettings>;
  return Number.isInteger(settings.eventMetadataDays) && settings.eventMetadataDays! >= 1 &&
    settings.eventMetadataDays! <= 3650 && Number.isInteger(settings.violationFrameDays) &&
    settings.violationFrameDays! >= 1 && settings.violationFrameDays! <= settings.eventMetadataDays!;
}
