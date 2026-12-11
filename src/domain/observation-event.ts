export type AssessmentLabel = "Compliant" | "Non-compliant" | "Uncertain";

export type ReviewStatus = "New" | "Reviewed" | "Corrected";

export type ObservationEvent = {
  id: string;
  happenedAt: string;
  area: string;
  camera: string;
  requirement: string;
  jobRole: string;
  uniformType: string;
  originalLabel: AssessmentLabel;
  currentLabel: AssessmentLabel;
  reviewStatus: ReviewStatus;
  confidence: number;
  frame?: string;
  modelName: string;
  correctedBy?: string;
  correctedAt?: string;
  staffIdentityId?: string;
  identityNote?: string;
};

export type ObservationFilters = {
  label: "Non-compliant" | "All events" | "Compliant";
  reviewStatus: "All statuses" | ReviewStatus;
  requirement: string;
  area: string;
  jobRole: string;
  uniformType: string;
  search: string;
  from: string;
  to: string;
};
