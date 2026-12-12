import { useState } from "react";
import type { FormEvent } from "react";
import { loadMonitoringConfiguration, saveMonitoringConfiguration } from "./data/monitoring-configuration";
import { applyObservationEventRetention } from "./data/observation-events";
import { loadObservationRetentionSettings, saveObservationRetentionSettings } from "./data/retention-settings";
import { isViolationAlertConfiguration, loadViolationAlertConfiguration, saveViolationAlertConfiguration } from "./data/violation-alerts";
import { availableModels, ppeChecks } from "./domain/monitoring-configuration";
import { isObservationRetentionSettings } from "./domain/retention-settings";
import { demoReviewers } from "./domain/violation-alert";
import type { MonitoringConfiguration } from "./domain/monitoring-configuration";

type ClassificationKey = "jobRoles" | "uniformTypes";

function ClassificationEditor({
  title,
  newItemLabel,
  values,
  onRename,
  onRemove,
  onAdd,
}: {
  title: string;
  newItemLabel: string;
  values: string[];
  onRename: (index: number, value: string) => void;
  onRemove: (index: number) => void;
  onAdd: (value: string) => boolean;
}) {
  const [newValue, setNewValue] = useState("");
  const idPrefix = title.toLowerCase().replaceAll(" ", "-");

  function addValue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (onAdd(newValue.trim())) setNewValue("");
  }

  return <section className="classification-card" aria-label={title}>
    <div><h2>{title}</h2><p>Used to classify Observation Events.</p></div>
    <ul className="classification-list">{values.map((value, index) => <li key={`${idPrefix}-${index}`}>
      <label htmlFor={`${idPrefix}-${index}`}>{title.slice(0, -1)} {index + 1}</label>
      <input id={`${idPrefix}-${index}`} value={value} onChange={(event) => onRename(index, event.target.value)} />
      <button className="remove-classification" type="button" aria-label={`Remove ${title.slice(0, -1)} ${value}`} onClick={() => onRemove(index)}>Remove</button>
    </li>)}</ul>
    <form className="classification-add" onSubmit={addValue}>
      <label htmlFor={`new-${idPrefix}`}>{newItemLabel}</label>
      <div><input id={`new-${idPrefix}`} aria-label={newItemLabel} value={newValue} onChange={(event) => setNewValue(event.target.value)} required /><button type="submit">Add {title.slice(0, -1)}</button></div>
    </form>
  </section>;
}

export function MonitoringSettings() {
  // shortcut: settings stay in browser storage until shared admin and Model services exist.
  const [configuration, setConfiguration] = useState(loadMonitoringConfiguration);
  const [feedback, setFeedback] = useState("");
  const [retentionSettings, setRetentionSettings] = useState(loadObservationRetentionSettings);
  const [retentionFeedback, setRetentionFeedback] = useState("");
  const [alertConfiguration, setAlertConfiguration] = useState(loadViolationAlertConfiguration);
  const [alertFeedback, setAlertFeedback] = useState("");

  function updateClassification(key: ClassificationKey, update: (values: string[]) => string[]) {
    setConfiguration((current) => ({ ...current, [key]: update(current[key]) }));
    setFeedback("");
  }

  function addClassification(key: ClassificationKey, value: string): boolean {
    if (!value) return false;
    if (configuration[key].some((item) => item.toLowerCase() === value.toLowerCase())) {
      setFeedback(`${key === "jobRoles" ? "Job Role" : "Uniform Type"} already exists.`);
      return false;
    }
    updateClassification(key, (values) => [...values, value]);
    return true;
  }

  function saveConfiguration() {
    const cleaned: MonitoringConfiguration = {
      ...configuration,
      jobRoles: configuration.jobRoles.map((value) => value.trim()),
      uniformTypes: configuration.uniformTypes.map((value) => value.trim()),
    };
    if (cleaned.jobRoles.some((value) => !value) || cleaned.uniformTypes.some((value) => !value)) {
      setFeedback("Classification names cannot be empty.");
      return;
    }
    const hasDuplicates = (values: string[]) => new Set(values.map((value) => value.toLowerCase())).size !== values.length;
    if (hasDuplicates(cleaned.jobRoles) || hasDuplicates(cleaned.uniformTypes)) {
      setFeedback("Job Roles and Uniform Types must have unique names.");
      return;
    }
    if (!saveMonitoringConfiguration(cleaned)) {
      setFeedback("Could not save Monitoring Setup in this browser.");
      return;
    }
    setConfiguration(cleaned);
    setFeedback("Monitoring configuration saved.");
  }

  function saveRetentionSettings() {
    if (!isObservationRetentionSettings(retentionSettings)) {
      setRetentionFeedback("Frame retention must be from 1 day up to the metadata retention period.");
      return;
    }
    if (!saveObservationRetentionSettings(retentionSettings)) {
      setRetentionFeedback("Could not save retention settings in this browser.");
      return;
    }
    setRetentionFeedback(applyObservationEventRetention(retentionSettings)
      ? "Retention settings saved; expired data was removed where present."
      : "Retention settings saved, but expired data could not be removed from this browser.");
  }

  function saveViolationAlerts() {
    if (!isViolationAlertConfiguration(alertConfiguration) || !saveViolationAlertConfiguration(alertConfiguration)) {
      setAlertFeedback("Could not save violation alerts in this browser.");
      return;
    }
    setAlertFeedback("Violation alerts saved.");
  }

  return <div className="page-content monitoring-settings-page">
    <div className="page-heading">
      <div>
        <div className="eyebrow"><span className="live-dot" /> ADMINISTRATION</div>
        <h1>Monitoring Setup</h1>
        <p className="page-subtitle">Choose the active Model and configure checks and staff classifications. These demo settings are stored in this browser.</p>
      </div>
    </div>

    {feedback && <p className={`settings-feedback ${feedback.startsWith("Could") || feedback.endsWith("already exists.") || feedback.endsWith("cannot be empty.") || feedback.endsWith("must have unique names.") ? "error" : "success"}`} role="status" aria-label="Monitoring settings feedback">{feedback}</p>}

    <section className="model-settings-card" aria-label="Model selection">
      <div><h2>Active Model</h2><p>One Model is active for this school at a time. Existing Observation Events keep their recorded Model.</p></div>
      <label htmlFor="active-model">Active Model</label>
      <select id="active-model" aria-label="Active Model" value={configuration.activeModelId} onChange={(event) => { setConfiguration((current) => ({ ...current, activeModelId: event.target.value })); setFeedback(""); }}>
        {availableModels.map((model) => <option key={model.id} value={model.id}>{model.name}</option>)}
      </select>
    </section>

    <section className="ppe-checks-card" aria-label="Protective equipment checks">
      <div><h2>Protective-equipment checks</h2><p>Enabled checks apply to future Model assessments.</p></div>
      <div className="ppe-check-list">{ppeChecks.map((check) => <label key={check} className="ppe-check-option"><input type="checkbox" checked={configuration.enabledPpeChecks.includes(check)} onChange={(event) => {
        setConfiguration((current) => ({
          ...current,
          enabledPpeChecks: event.target.checked
            ? [...current.enabledPpeChecks, check]
            : current.enabledPpeChecks.filter((item) => item !== check),
        }));
        setFeedback("");
      }} /><span>{check}</span></label>)}</div>
    </section>

    <section className="alert-settings-card" aria-label="Violation Event alerts">
      <div><h2>In-app Violation Event alerts</h2><p>Choose which violation types create notifications and which demo reviewers receive them.</p></div>
      {alertFeedback && <p className={`settings-feedback ${alertFeedback.startsWith("Could") ? "error" : "success"}`} role="status" aria-label="Violation alerts feedback">{alertFeedback}</p>}
      <h3>Violation types</h3>
      <div className="ppe-check-list">{ppeChecks.map((type) => <label key={type} className="ppe-check-option"><input type="checkbox" aria-label={`${type} violation alerts`} checked={alertConfiguration.violationTypes.includes(type)} onChange={(event) => {
        setAlertConfiguration((current) => ({
          ...current,
          violationTypes: event.target.checked
            ? [...current.violationTypes, type]
            : current.violationTypes.filter((item) => item !== type),
        }));
        setAlertFeedback("");
      }} /><span>{type}</span></label>)}</div>
      <h3>Reviewers who receive alerts</h3>
      <div className="ppe-check-list">{demoReviewers.map((reviewer) => <label key={reviewer.id} className="ppe-check-option"><input type="checkbox" aria-label={`${reviewer.name} alert recipient`} checked={alertConfiguration.reviewerIds.includes(reviewer.id)} onChange={(event) => {
        setAlertConfiguration((current) => ({
          ...current,
          reviewerIds: event.target.checked
            ? [...current.reviewerIds, reviewer.id]
            : current.reviewerIds.filter((item) => item !== reviewer.id),
        }));
        setAlertFeedback("");
      }} /><span>{reviewer.name}</span></label>)}</div>
      <button className="save-correction" type="button" onClick={saveViolationAlerts}>Save violation alerts</button>
    </section>

    <div className="classification-editors">
      <ClassificationEditor
        title="Job Roles"
        newItemLabel="New Job Role"
        values={configuration.jobRoles}
        onRename={(index, value) => updateClassification("jobRoles", (values) => values.map((item, itemIndex) => itemIndex === index ? value : item))}
        onRemove={(index) => updateClassification("jobRoles", (values) => values.filter((_, itemIndex) => itemIndex !== index))}
        onAdd={(value) => addClassification("jobRoles", value)}
      />
      <ClassificationEditor
        title="Uniform Types"
        newItemLabel="New Uniform Type"
        values={configuration.uniformTypes}
        onRename={(index, value) => updateClassification("uniformTypes", (values) => values.map((item, itemIndex) => itemIndex === index ? value : item))}
        onRemove={(index) => updateClassification("uniformTypes", (values) => values.filter((_, itemIndex) => itemIndex !== index))}
        onAdd={(value) => addClassification("uniformTypes", value)}
      />
    </div>

    <section className="retention-settings-card" aria-label="Observation Event retention">
      <div><h2>Data retention</h2><p>Expired Observation Event metadata and Violation Event frames are removed when this app loads or these settings are saved. Frame retention cannot exceed metadata retention.</p></div>
      {retentionFeedback && <p className={`settings-feedback ${retentionFeedback.startsWith("Could") || retentionFeedback.startsWith("Frame retention") || retentionFeedback.includes("could not") ? "error" : "success"}`} role="status" aria-label="Retention settings feedback">{retentionFeedback}</p>}
      <label htmlFor="event-metadata-retention">Event metadata retention (days)</label>
      <input id="event-metadata-retention" aria-label="Event metadata retention (days)" type="number" min="1" max="3650" step="1" value={retentionSettings.eventMetadataDays} onChange={(event) => { setRetentionSettings((settings) => ({ ...settings, eventMetadataDays: Number(event.target.value) })); setRetentionFeedback(""); }} />
      <label htmlFor="violation-frame-retention">Violation frame retention (days)</label>
      <input id="violation-frame-retention" aria-label="Violation frame retention (days)" type="number" min="1" max="3650" step="1" value={retentionSettings.violationFrameDays} onChange={(event) => { setRetentionSettings((settings) => ({ ...settings, violationFrameDays: Number(event.target.value) })); setRetentionFeedback(""); }} />
      <button className="save-correction" type="button" onClick={saveRetentionSettings}>Save retention settings</button>
    </section>

    <div className="settings-footer"><p>Configured Job Roles and Uniform Types are available in Observation Event filters and ready for dashboard filtering.</p><button className="save-correction" type="button" onClick={saveConfiguration}>Save monitoring configuration</button></div>
  </div>;
}
