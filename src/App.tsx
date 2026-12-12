import { useEffect, useState } from "react";
import type { ObservationEvent, ObservationFilters } from "./domain/observation-event";
import { loadObservationEvents, saveObservationEvents } from "./data/observation-events";
import type { StaffMember } from "./domain/staff-member";
import { loadStaffMembers, saveStaffMembers } from "./data/staff-members";
import { CameraManagement } from "./CameraManagement";
import { MonitoringSettings } from "./MonitoringSettings";
import { loadMonitoringConfiguration } from "./data/monitoring-configuration";
import { loadInAppNotifications, loadViolationAlertConfiguration, saveInAppNotifications, syncViolationNotifications } from "./data/violation-alerts";
import type { InAppNotification } from "./domain/violation-alert";
import { demoReviewers } from "./domain/violation-alert";
import { Dashboard } from "./Dashboard";

const emptyFilters: ObservationFilters = {
  label: "Non-compliant",
  reviewStatus: "All statuses",
  requirement: "All requirements",
  area: "All areas",
  jobRole: "All roles",
  uniformType: "All uniform types",
  search: "",
  from: "",
  to: "",
};

function formatDateTime(value: string): { date: string; time: string } {
  const date = new Date(value);
  return {
    date: new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date),
    time: new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit", hour12: false }).format(date),
  };
}

function getUnique(events: ObservationEvent[], key: "requirement" | "area" | "jobRole" | "uniformType", configuredValues: string[] = []): string[] {
  return [...new Set([...events.map((event) => event[key]), ...configuredValues])].sort();
}

function Icon({ name }: { name: "shield" | "list" | "search" | "chevron" | "close" | "calendar" | "camera" | "settings" | "bell" }) {
  const paths = {
    shield: <><path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z" /><path d="m9 12 2 2 4-4" /></>,
    list: <><path d="M8 6h13M8 12h13M8 18h13" /><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    camera: <><path d="M4 7h3l1.5-2h7L17 7h3v12H4z" /><circle cx="12" cy="13" r="3.5" /></>,
    settings: <><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9L16 20.7h-2.8l-.3-1.8a8 8 0 0 1-1.7-.6l-1.5.9-2-2 1-1.5a8 8 0 0 1-.6-1.7l-1.8-.3v-2.8l1.8-.3c.1-.6.3-1.1.6-1.6l-1-1.5 2-2 1.5.9c.5-.3 1.1-.5 1.7-.6l.3-1.8H16l.3 1.8c.6.1 1.1.3 1.6.6l1.6-.9 1.4 2.4-1.4 1.1.1.1" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  };

  return <svg aria-hidden="true" className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function App() {
  const [initialEvents] = useState(loadObservationEvents);
  const defaultSelectedEvent = initialEvents.find((event) => event.currentLabel === "Non-compliant") ?? null;
  const [events, setEvents] = useState(initialEvents);
  const [monitoringConfig, setMonitoringConfig] = useState(loadMonitoringConfiguration);
  const [alertConfiguration, setAlertConfiguration] = useState(loadViolationAlertConfiguration);
  const [notifications, setNotifications] = useState(loadInAppNotifications);
  const [activeReviewerId, setActiveReviewerId] = useState("demo-reviewer");
  const [showNotifications, setShowNotifications] = useState(false);
  const [staffMembers, setStaffMembers] = useState(loadStaffMembers);
  const [filters, setFilters] = useState(emptyFilters);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(defaultSelectedEvent?.id ?? null);
  const [draftLabel, setDraftLabel] = useState<ObservationEvent["currentLabel"]>("Non-compliant");
  const [role, setRole] = useState<"Reviewer" | "Admin" | "Read-only">("Reviewer");
  const [feedback, setFeedback] = useState("");
  const [identityFeedback, setIdentityFeedback] = useState("");
  const [staffFeedback, setStaffFeedback] = useState("");
  const [identityStaffId, setIdentityStaffId] = useState(defaultSelectedEvent?.staffIdentityId ?? "");
  const [identityNote, setIdentityNote] = useState(defaultSelectedEvent?.identityNote ?? "");
  const [staffName, setStaffName] = useState("");
  const [staffId, setStaffId] = useState("");
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [showStaffManager, setShowStaffManager] = useState(false);
  const [activePage, setActivePage] = useState<"dashboard" | "events" | "cameras" | "settings">("events");

  useEffect(() => {
    setNotifications(syncViolationNotifications(events, alertConfiguration));
  }, [events, alertConfiguration]);

  const filteredEvents = events.filter((event) => {
    if (filters.label === "Non-compliant" && event.currentLabel !== "Non-compliant") return false;
    if (filters.label === "Compliant" && event.currentLabel !== "Compliant") return false;
    if (filters.reviewStatus !== "All statuses" && event.reviewStatus !== filters.reviewStatus) return false;
    if (filters.requirement !== "All requirements" && event.requirement !== filters.requirement) return false;
    if (filters.area !== "All areas" && event.area !== filters.area) return false;
    if (filters.jobRole !== "All roles" && event.jobRole !== filters.jobRole) return false;
    if (filters.uniformType !== "All uniform types" && event.uniformType !== filters.uniformType) return false;

    const eventTime = new Date(event.happenedAt).getTime();
    if (filters.from && eventTime < new Date(filters.from).getTime()) return false;
    if (filters.to && eventTime > new Date(filters.to).getTime() + 59_999) return false;

    const search = filters.search.trim().toLowerCase();
    return !search || [event.id, event.requirement, event.area, event.camera, event.jobRole, event.uniformType]
      .some((value) => value.toLowerCase().includes(search));
  });

  const selectedEvent = events.find((event) => event.id === selectedEventId) ?? null;
  const todayLabel = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date());
  const activeReviewer = demoReviewers.find((reviewer) => reviewer.id === activeReviewerId) ?? demoReviewers[0];
  const demoName = role === "Admin" ? "Demo Admin" : role === "Reviewer" ? activeReviewer.name : "Demo Viewer";
  const demoInitials = role === "Admin" ? "DA" : role === "Reviewer" ? activeReviewer.name.split(" ").map((part) => part[0]).join("").slice(0, 2) : "DV";
  const reviewerNotifications = notifications.filter((notification) => notification.recipientId === activeReviewerId);
  const unreadNotificationCount = reviewerNotifications.filter((notification) => !notification.readAt).length;

  function updateFilter<K extends keyof ObservationFilters>(key: K, value: ObservationFilters[K]) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function openEventReview() {
    setMonitoringConfig(loadMonitoringConfiguration());
    setAlertConfiguration(loadViolationAlertConfiguration());
    setEvents(loadObservationEvents());
    setActivePage("events");
  }

  function changeRole(nextRole: typeof role) {
    setRole(nextRole);
    setShowNotifications(false);
    if (nextRole !== "Admin" && activePage === "settings") openEventReview();
  }

  function markNotificationRead(notification: InAppNotification) {
    if (notification.readAt) return;
    const nextNotifications = notifications.map((item) => item.id === notification.id
      ? { ...item, readAt: new Date().toISOString() }
      : item);
    setNotifications(nextNotifications);
    saveInAppNotifications(nextNotifications);
  }

  function openNotification(notification: InAppNotification) {
    const event = events.find((item) => item.id === notification.eventId);
    if (!event) return;
    setFilters(emptyFilters);
    openEvent(event);
    openEventReview();
    setSelectedEventId(event.id);
    markNotificationRead(notification);
    setShowNotifications(false);
  }

  function persistEvents(nextEvents: ObservationEvent[], successMessage: string) {
    setEvents(nextEvents);
    setFeedback(saveObservationEvents(nextEvents) ? successMessage : "Could not save this change in this browser.");
  }

  function openEvent(event: ObservationEvent) {
    setSelectedEventId(event.id);
    setDraftLabel(event.currentLabel);
    setIdentityStaffId(event.staffIdentityId ?? "");
    setIdentityNote(event.identityNote ?? "");
    setFeedback("");
    setIdentityFeedback("");
  }

  function saveIdentityAnnotation(event: ObservationEvent) {
    if (role === "Read-only") return;
    const nextEvents = events.map((item) => item.id === event.id
      ? { ...item, staffIdentityId: identityStaffId || undefined, identityNote: identityNote.trim() || undefined }
      : item);
    setEvents(nextEvents);
    setIdentityFeedback(saveObservationEvents(nextEvents)
      ? "Manual identity annotation saved."
      : "Could not save this annotation in this browser.");
  }

  function saveStaffMember(formEvent: React.FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    if (role !== "Admin" || !staffName.trim()) return;
    const nextMember: StaffMember = {
      id: editingStaffId ?? `staff-${crypto.randomUUID()}`,
      name: staffName.trim(),
      ...(staffId.trim() ? { staffId: staffId.trim() } : {}),
    };
    const nextStaff = editingStaffId
      ? staffMembers.map((member) => member.id === editingStaffId ? nextMember : member)
      : [...staffMembers, nextMember];
    setStaffMembers(nextStaff);
    setStaffFeedback(saveStaffMembers(nextStaff) ? "Staff member saved." : "Could not save staff in this browser.");
    setStaffName("");
    setStaffId("");
    setEditingStaffId(null);
  }

  function editStaffMember(member: StaffMember) {
    setEditingStaffId(member.id);
    setStaffName(member.name);
    setStaffId(member.staffId ?? "");
    setStaffFeedback("");
  }

  function correctSelectedEvent(event: ObservationEvent) {
    if (role === "Read-only" || draftLabel === event.currentLabel) return;
    const nextEvents = events.map((item) => item.id === event.id
      ? {
          ...item,
          currentLabel: draftLabel,
          reviewStatus: "Corrected" as const,
          correctedBy: demoName,
          correctedAt: new Date().toISOString(),
        }
      : item);
    persistEvents(nextEvents, "Label updated and saved in this browser.");
  }

  function updateReviewStatus(event: ObservationEvent, status: ObservationEvent["reviewStatus"]) {
    if (role === "Read-only") return;
    const nextEvents = events.map((item) => item.id === event.id ? { ...item, reviewStatus: status } : item);
    persistEvents(nextEvents, `Review status changed to ${status.toLowerCase()}.`);
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">Skip to main content</a>
      <aside className="sidebar">
        <a className="brand" href="#main" aria-label="Kitchen Monitor home">
          <span className="brand-mark"><Icon name="shield" /></span>
          <span className="brand-copy"><strong>Kitchen Monitor</strong><small>School operations</small></span>
        </a>
        <div className="workspace-switcher">
          <span className="workspace-avatar">SC</span>
          <span><strong>Springfield Campus</strong><small>School workspace</small></span>
        </div>
        <nav aria-label="Primary navigation" className="primary-nav">
          <p className="nav-label">WORKSPACE</p>
          <button className={activePage === "dashboard" ? "nav-link active" : "nav-link"} type="button" aria-current={activePage === "dashboard" ? "page" : undefined} onClick={() => setActivePage("dashboard")}><Icon name="shield" /><span>Dashboard</span></button>
          <button className={activePage === "events" ? "nav-link active" : "nav-link"} type="button" aria-current={activePage === "events" ? "page" : undefined} onClick={openEventReview}>
            <Icon name="list" /><span>Event review</span><span className="nav-count">{events.filter((event) => event.reviewStatus === "New").length}</span>
          </button>
          <button className={activePage === "cameras" ? "nav-link active" : "nav-link"} type="button" aria-current={activePage === "cameras" ? "page" : undefined} onClick={() => setActivePage("cameras")}>
            <Icon name="camera" /><span>Cameras &amp; Areas</span>
          </button>
          {role === "Admin" && <button className={activePage === "settings" ? "nav-link active" : "nav-link"} type="button" aria-current={activePage === "settings" ? "page" : undefined} onClick={() => setActivePage("settings")}><Icon name="settings" /><span>Monitoring setup</span></button>}
        </nav>
        <div className="sidebar-foot">
          <div className="demo-indicator"><span className="status-dot green" /> Sample events loaded</div>
          <span className="sidebar-version">Review workspace · Demo data</span>
        </div>
      </aside>

      <main className="main-content" id="main">
        <header className="topbar">
          <div className="breadcrumbs"><span>School workspace</span><Icon name="chevron" /><strong>{activePage === "dashboard" ? "Dashboard" : activePage === "events" ? "Event review" : activePage === "cameras" ? "Cameras & Areas" : "Monitoring Setup"}</strong></div>
          <div className="topbar-actions">
            <div className="user-menu"><span className="user-avatar">{demoInitials}</span><span className="user-copy"><strong>{demoName}</strong><small>{role}</small></span></div>
            {role === "Reviewer" && <label className="demo-reviewer-account"><span>Demo reviewer</span><select aria-label="Demo reviewer account" value={activeReviewerId} onChange={(event) => { setActiveReviewerId(event.target.value); setShowNotifications(false); }}>{demoReviewers.map((reviewer) => <option key={reviewer.id} value={reviewer.id}>{reviewer.name}</option>)}</select></label>}
            {role === "Reviewer" && <div className="notifications-menu">
              <button className="notifications-trigger" type="button" aria-label={`Notifications, ${unreadNotificationCount} unread`} aria-expanded={showNotifications} onClick={() => setShowNotifications((shown) => !shown)}><Icon name="bell" /><span className="notification-label">Alerts</span><span className="notification-count">{unreadNotificationCount}</span></button>
              {showNotifications && <section className="notification-panel" aria-label="Notifications">
                <div className="notification-panel-heading"><strong>Notifications</strong><button className="text-button" type="button" onClick={() => setShowNotifications(false)}>Close</button></div>
                {reviewerNotifications.length === 0 ? <p className="notification-empty">No alerts for this demo reviewer.</p> : <ul>{reviewerNotifications.map((notification) => {
                  const event = events.find((item) => item.id === notification.eventId);
                  if (!event) return null;
                  return <li key={notification.id}><button className={notification.readAt ? "notification-item" : "notification-item unread"} type="button" aria-label={`Review ${event.id}`} onClick={() => openNotification(notification)}><strong>{event.requirement} violation</strong><span>{event.area} · {event.camera}</span><small>{formatDateTime(event.happenedAt).date} · {notification.readAt ? "Read" : "New"}</small></button></li>;
                })}</ul>}
              </section>}
            </div>}
            <span className="data-mode"><span className="status-dot green" /> Sample data</span>
            <label className="demo-role"><span>Demo role</span><select aria-label="Demo role" value={role} onChange={(event) => changeRole(event.target.value as typeof role)}><option>Reviewer</option><option>Admin</option><option>Read-only</option></select></label>
          </div>
        </header>

        <nav className="mobile-primary-nav" aria-label="Mobile primary navigation">
          <button className={activePage === "dashboard" ? "nav-link active" : "nav-link"} type="button" aria-current={activePage === "dashboard" ? "page" : undefined} onClick={() => setActivePage("dashboard")}><Icon name="shield" /><span>Dashboard</span></button>
          <button className={activePage === "events" ? "nav-link active" : "nav-link"} type="button" aria-current={activePage === "events" ? "page" : undefined} onClick={openEventReview}><Icon name="list" /><span>Event review</span></button>
          <button className={activePage === "cameras" ? "nav-link active" : "nav-link"} type="button" aria-current={activePage === "cameras" ? "page" : undefined} onClick={() => setActivePage("cameras")}><Icon name="camera" /><span>Cameras &amp; Areas</span></button>
          {role === "Admin" && <button className={activePage === "settings" ? "nav-link active" : "nav-link"} type="button" aria-current={activePage === "settings" ? "page" : undefined} onClick={() => setActivePage("settings")}><Icon name="settings" /><span>Monitoring setup</span></button>}
        </nav>

        {activePage === "dashboard" ? <Dashboard events={events} /> : activePage === "events" ? <div className="page-content" id="events">
          <div className="page-heading">
            <div>
              <div className="eyebrow"><span className="live-dot" /> KITCHEN COMPLIANCE</div>
              <h1>Event review</h1>
              <p className="page-subtitle">Review protective-equipment observations captured across your kitchen areas.</p>
            </div>
            <div className="heading-meta"><span className="date-stamp"><Icon name="calendar" /> Today, {todayLabel}</span>{role === "Admin" && <button className="manage-staff-button" type="button" aria-expanded={showStaffManager} onClick={() => setShowStaffManager((shown) => !shown)}>Manage staff</button>}</div>
          </div>

          {showStaffManager && role === "Admin" && <section className="staff-manager" aria-label="Manage staff list">
            <div className="staff-manager-heading"><div><h2>Staff list</h2><p>Manual identity references for event review</p></div><button className="text-button" type="button" onClick={() => setShowStaffManager(false)}>Close</button></div>
            <form className="staff-form" onSubmit={saveStaffMember}>
              <label>Staff name<input aria-label="Staff name" value={staffName} onChange={(event) => setStaffName(event.target.value)} required /></label>
              <label>Staff ID (optional)<input aria-label="Staff ID" value={staffId} onChange={(event) => setStaffId(event.target.value)} /></label>
              <button className="save-correction" type="submit">{editingStaffId ? "Update staff member" : "Save staff member"}</button>
              {editingStaffId && <button className="text-button" type="button" onClick={() => { setEditingStaffId(null); setStaffName(""); setStaffId(""); }}>Cancel edit</button>}
            </form>
            {staffFeedback && <p className={`save-feedback ${staffFeedback.startsWith("Could") ? "error" : "success"}`} role="status" aria-label="Staff feedback">{staffFeedback}</p>}
            <ul className="staff-list">{staffMembers.map((member) => <li key={member.id}><span>{member.name}{member.staffId ? ` · ${member.staffId}` : ""}</span><button className="text-button" type="button" aria-label={`Edit ${member.name}`} onClick={() => editStaffMember(member)}>Edit</button></li>)}</ul>
          </section>}

          <section className="queue-summary" aria-label="Event queue summary">
            <div className="summary-main"><span className="summary-icon"><Icon name="list" /></span><span><strong>{filteredEvents.length} events</strong><small>in this view</small></span></div>
            <span className="summary-divider" />
            <div className="summary-metric"><span className="metric-value alert-text">{events.filter((event) => event.reviewStatus === "New").length}</span><span>Need review</span></div>
            <span className="summary-divider" />
            <div className="summary-metric"><span className="metric-value">{events.filter((event) => event.reviewStatus === "Reviewed").length}</span><span>Reviewed today</span></div>
          </section>

          <section className="review-workspace" aria-label="Observation Event review">
            <div className="event-list-panel">
              <div className="panel-heading">
                <div><h2>Observation Events</h2><p>Latest camera assessments</p></div>
                <span className="count-pill">{filteredEvents.length} shown</span>
              </div>

              <div className="assessment-tabs" role="group" aria-label="Filter by assessment">
                {(["Non-compliant", "All events", "Compliant"] as const).map((label) => (
                  <button
                    className={filters.label === label ? "assessment-tab selected" : "assessment-tab"}
                    key={label}
                    type="button"
                    aria-pressed={filters.label === label}
                    onClick={() => updateFilter("label", label)}
                  >
                    {label === "Non-compliant" && <span className="tab-indicator danger" />}
                    {label === "Compliant" && <span className="tab-indicator success" />}
                    {label}
                  </button>
                ))}
              </div>

              <div className="filter-toolbar">
                  <label className="search-control">
                  <Icon name="search" />
                  <span className="visually-hidden">Search events</span>
                  <input value={filters.search} onChange={(event) => updateFilter("search", event.target.value)} placeholder="Search events" />
                </label>
                <label className="filter-control"><span className="visually-hidden">Requirement</span><select aria-label="Requirement" value={filters.requirement} onChange={(event) => updateFilter("requirement", event.target.value)}><option>All requirements</option>{getUnique(events, "requirement", monitoringConfig.enabledPpeChecks).map((value) => <option key={value}>{value}</option>)}</select></label>
                <label className="filter-control"><span className="visually-hidden">Kitchen Area</span><select aria-label="Kitchen Area" value={filters.area} onChange={(event) => updateFilter("area", event.target.value)}><option>All areas</option>{getUnique(events, "area").map((value) => <option key={value}>{value}</option>)}</select></label>
                <label className="filter-control"><span className="visually-hidden">Review status</span><select aria-label="Review status filter" value={filters.reviewStatus} onChange={(event) => updateFilter("reviewStatus", event.target.value as ObservationFilters["reviewStatus"])}><option>All statuses</option><option>New</option><option>Reviewed</option><option>Corrected</option></select></label>
                <details className="more-filters">
                  <summary>More filters</summary>
                  <div className="more-filters-menu">
                    <label>Job Role<select aria-label="Job Role" value={filters.jobRole} onChange={(event) => updateFilter("jobRole", event.target.value)}><option>All roles</option>{getUnique(events, "jobRole", monitoringConfig.jobRoles).map((value) => <option key={value}>{value}</option>)}</select></label>
                    <label>Uniform Type<select aria-label="Uniform Type" value={filters.uniformType} onChange={(event) => updateFilter("uniformType", event.target.value)}><option>All uniform types</option>{getUnique(events, "uniformType", monitoringConfig.uniformTypes).map((value) => <option key={value}>{value}</option>)}</select></label>
                    <label>From<input aria-label="From date and time" type="datetime-local" value={filters.from} onChange={(event) => updateFilter("from", event.target.value)} /></label>
                    <label>To<input aria-label="To date and time" type="datetime-local" value={filters.to} onChange={(event) => updateFilter("to", event.target.value)} /></label>
                  </div>
                </details>
              </div>

              <div className="table-scroll-region">
                <table className="event-table">
                  <thead><tr><th scope="col">Observation</th><th scope="col">Kitchen area</th><th scope="col">Time</th><th scope="col">Assessment</th><th scope="col">Review</th><th scope="col"><span className="visually-hidden">Open</span></th></tr></thead>
                  <tbody>
                    {filteredEvents.map((event) => {
                      const { date, time } = formatDateTime(event.happenedAt);
                      return (
                        <tr className={selectedEventId === event.id ? "event-row selected" : "event-row"} key={event.id} aria-selected={selectedEventId === event.id}>
                          <td className="observation-cell"><button className="event-open-button" type="button" onClick={() => openEvent(event)} aria-label={`Open ${event.id}, ${event.requirement}, ${event.currentLabel}`}><span className={`requirement-icon requirement-${event.requirement.toLowerCase().replaceAll(" ", "-")}`}>{event.requirement.slice(0, 1)}</span><span><strong>{event.requirement}</strong><small>{event.camera} · {event.id}</small></span></button></td>
                          <td className="area-cell"><span>{event.area}</span><small>{event.jobRole} · {event.uniformType}</small></td>
                          <td className="time-cell"><span>{time}</span><small>{date}</small></td>
                          <td><span className={`label-badge label-${event.currentLabel.toLowerCase()}`}>{event.currentLabel}</span></td>
                          <td><span className={`review-badge review-${event.reviewStatus.toLowerCase()}`}><span className="badge-dot" />{event.reviewStatus}</span></td>
                          <td><button className="row-chevron" type="button" aria-label={`View ${event.id} details`} onClick={() => openEvent(event)}><Icon name="chevron" /></button></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {filteredEvents.length === 0 && <div className="empty-state"><span className="empty-icon"><Icon name="search" /></span><strong>No events match these filters</strong><p>Try changing the assessment or clearing a filter.</p></div>}
              </div>
              <div className="table-footer"><span>Showing <strong>{filteredEvents.length}</strong> of <strong>{events.length}</strong> sample events</span><button className="text-button" type="button" onClick={() => setFilters(emptyFilters)}>Clear filters</button></div>
            </div>

            <aside className="detail-panel" aria-label="Event details">
              {selectedEvent ? (
                <>
                  <div className="detail-header"><div><span className="detail-eyebrow">EVENT DETAILS</span><h2>{selectedEvent.id}</h2></div><button className="icon-button close-detail" type="button" aria-label="Close event details" onClick={() => setSelectedEventId(null)}><Icon name="close" /></button></div>
                  <div className="detail-content">
                    <div className="detail-event-title"><span role="status" aria-label="Current assessment" className={`label-badge label-${selectedEvent.currentLabel.toLowerCase()}`}>{selectedEvent.currentLabel}</span><span className="detail-time">{formatDateTime(selectedEvent.happenedAt).time} · {formatDateTime(selectedEvent.happenedAt).date}</span></div>
                    {selectedEvent.frame ? <div className="evidence-frame"><img src={selectedEvent.frame} alt={`Full captured camera frame from ${selectedEvent.camera}`} /><span className="frame-tag">FULL FRAME · {selectedEvent.camera}</span></div> : <div className="no-frame"><span className="no-frame-icon"><Icon name="shield" /></span><strong>No frame saved</strong><span>Frames are kept only for Violation Events and expire according to retention settings.</span></div>}
                    <dl className="event-metadata">
                      <div><dt>Requirement</dt><dd>{selectedEvent.requirement}</dd></div>
                      <div><dt>Kitchen area</dt><dd>{selectedEvent.area}</dd></div>
                      <div><dt>Camera</dt><dd>{selectedEvent.camera}</dd></div>
                      <div><dt>Staff category</dt><dd>{selectedEvent.jobRole} · {selectedEvent.uniformType}</dd></div>
                      <div><dt>Original model label</dt><dd>{selectedEvent.originalLabel} <span className="confidence">{selectedEvent.confidence}% confidence</span></dd></div>
                      <div><dt>Model</dt><dd>{selectedEvent.modelName}</dd></div>
                    </dl>
                    <section className="identity-annotation" aria-label="Manual identity annotation">
                      <div><strong>Manual identity annotation</strong><p>Entered manually; no identity matching is performed.</p></div>
                      {role === "Read-only" ? <dl className="identity-summary"><div><dt>Staff member</dt><dd>{staffMembers.find((member) => member.id === selectedEvent.staffIdentityId)?.name ?? "Not assigned"}</dd></div><div><dt>Note</dt><dd>{selectedEvent.identityNote || "None"}</dd></div></dl> : <form className="identity-form" onSubmit={(event) => { event.preventDefault(); saveIdentityAnnotation(selectedEvent); }}>
                        <label htmlFor="staff-identity">Staff identity</label>
                        <select id="staff-identity" aria-label="Staff identity" value={identityStaffId} onChange={(event) => setIdentityStaffId(event.target.value)}><option value="">No staff member selected</option>{staffMembers.map((member) => <option key={member.id} value={member.id}>{member.name}{member.staffId ? ` · ${member.staffId}` : ""}</option>)}</select>
                        <label htmlFor="identity-note">Identity note</label>
                        <textarea id="identity-note" aria-label="Identity note" rows={2} value={identityNote} onChange={(event) => setIdentityNote(event.target.value)} />
                        {identityFeedback && <p className={`save-feedback ${identityFeedback.startsWith("Could") ? "error" : "success"}`} role="status" aria-label="Identity feedback">{identityFeedback}</p>}
                        <button className="save-correction" type="submit">Save identity annotation</button>
                      </form>}
                    </section>
                    {selectedEvent.correctedBy && selectedEvent.correctedAt && <div className="audit-entry"><span className="audit-check">✓</span><span><strong>Corrected by {selectedEvent.correctedBy}</strong><small>{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(selectedEvent.correctedAt))}</small></span></div>}
                    <div className="review-status-card"><div><span className="status-dot amber" /><span><strong>Review status</strong><small>Current queue state</small></span></div><label className="visually-hidden" htmlFor="review-status">Review status</label><select id="review-status" aria-label="Review status" value={selectedEvent.reviewStatus} disabled={role === "Read-only"} onChange={(event) => updateReviewStatus(selectedEvent, event.target.value as ObservationEvent["reviewStatus"])}><option>New</option><option>Reviewed</option>{selectedEvent.correctedBy && selectedEvent.correctedAt && <option>Corrected</option>}</select></div>
                    {role !== "Read-only" ? <form className="correction-form" onSubmit={(event) => { event.preventDefault(); correctSelectedEvent(selectedEvent); }}>
                      <label htmlFor="corrected-label">Corrected label</label>
                      <select id="corrected-label" aria-label="Corrected label" value={draftLabel} onChange={(event) => setDraftLabel(event.target.value as ObservationEvent["currentLabel"])}><option>Compliant</option><option>Non-compliant</option><option>Uncertain</option></select>
                      <p>The original Model label stays in the event history. Saving a changed label marks the event Corrected.</p>
                      {feedback && <p className={feedback.startsWith("Could") ? "save-feedback error" : "save-feedback success"} role="status" aria-label="Save feedback" aria-live="polite">{feedback}</p>}
                      <button className="save-correction" type="submit" disabled={draftLabel === selectedEvent.currentLabel}>Save correction</button>
                    </form> : <p className="read-only-note">Read-only access · corrections are disabled.</p>}
                    {role === "Read-only" && feedback && <div className="sr-only" role="status" aria-label="Save feedback" aria-live="polite">{feedback}</div>}
                  </div>
                </>
              ) : (
                <div className="detail-empty"><span className="detail-empty-icon"><Icon name="list" /></span><strong>Select an event</strong><p>Choose an Observation Event to review its details and evidence.</p></div>
              )}
            </aside>
          </section>

          <footer className="page-footer"><span>Observation results support review and are not a substitute for staff supervision.</span><span>All times shown in local time</span></footer>
        </div> : activePage === "cameras" ? <CameraManagement isAdmin={role === "Admin"} /> : role === "Admin" ? <MonitoringSettings /> : null}
      </main>
    </div>
  );
}

export default App;
