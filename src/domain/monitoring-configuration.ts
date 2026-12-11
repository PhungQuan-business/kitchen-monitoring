export const availableModels = [
  { id: "kitchen-ppe-v2-4", name: "Kitchen PPE · v2.4" },
  { id: "kitchen-ppe-v2-3", name: "Kitchen PPE · v2.3" },
  { id: "kitchen-ppe-lite-v1-8", name: "Kitchen PPE Lite · v1.8" },
] as const;

export const ppeChecks = ["Protective clothing", "Hats", "Boots", "Gloves", "Masks"] as const;

export type MonitoringConfiguration = {
  activeModelId: string;
  enabledPpeChecks: string[];
  jobRoles: string[];
  uniformTypes: string[];
};

export const defaultMonitoringConfiguration: MonitoringConfiguration = {
  activeModelId: "kitchen-ppe-v2-4",
  enabledPpeChecks: [...ppeChecks],
  jobRoles: ["Cook", "Kitchen assistant", "Cleaner"],
  uniformTypes: ["Chef coat", "Apron", "Sanitation uniform"],
};
