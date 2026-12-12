export const demoReviewers = [
  { id: "demo-reviewer", name: "Demo Reviewer" },
  { id: "kitchen-supervisor", name: "Kitchen Supervisor" },
] as const;

export type ViolationAlertConfiguration = {
  violationTypes: string[];
  reviewerIds: string[];
};

export type InAppNotification = {
  id: string;
  eventId: string;
  recipientId: string;
  createdAt: string;
  readAt?: string;
};
