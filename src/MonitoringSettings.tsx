import { useState } from "react";
import type { FormEvent } from "react";
import { loadMonitoringConfiguration, saveMonitoringConfiguration } from "./data/monitoring-configuration";
import { availableModels, ppeChecks } from "./domain/monitoring-configuration";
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
      <input id={`${idPrefix}-${index}`} aria-label={`${title.slice(0, -1)}: ${value}`} value={value} onChange={(event) => onRename(index, event.target.value)} />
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

    <div className="settings-footer"><p>Configured Job Roles and Uniform Types are available in Observation Event filters and ready for dashboard filtering.</p><button className="save-correction" type="button" onClick={saveConfiguration}>Save monitoring configuration</button></div>
  </div>;
}
