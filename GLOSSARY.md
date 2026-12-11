# School Kitchen Monitoring

This context covers monitoring kitchen work areas for staff protective-equipment compliance and reviewing the resulting observations.

## Monitoring

**Camera**:
A video source assigned to a **Kitchen Area** for live monitoring.
_Avoid_: feed, device (when referring to the configured video source)

**Kitchen Area**:
A named part of the school kitchen used to organize cameras and observations.
_Avoid_: zone, location (when referring to this configured area)

**Model**:
An AI system selected by an administrator to assess staff uniform categories and protective-equipment requirements in camera images.
_Avoid_: detector (as a product-facing name)

**Observation Event**:
A saved assessment of one person's observed compliance with a requirement, classified as compliant, non-compliant, or uncertain. Consecutive detections are grouped only within one continuous sighting on one camera.
_Avoid_: record, alert (these do not describe the observation itself)

**Violation Event**:
A non-compliant **Observation Event**, with its requirement, area, time, and full frame captured as evidence.
_Avoid_: incident (unless a separate incident workflow is introduced)

**Compliance Event**:
A compliant **Observation Event**. It contributes to dashboard metrics and is not accompanied by a saved frame.
_Avoid_: compliance summary

**Uncertain Event**:
An **Observation Event** for which the **Model** cannot confidently determine compliance. It remains distinct from compliant and non-compliant results.
_Avoid_: unknown event

## Staff Classification and Review

**Job Role**:
An administrator-defined staff role used to classify observations, such as cook or cleaner.
_Avoid_: position (when referring to this classification)

**Uniform Type**:
An administrator-defined uniform category used to classify staff observations.
_Avoid_: outfit

**Identity Annotation**:
A reviewer's manual association of an event with a staff-list entry or a note. It is not an identity inferred by the **Model**.
_Avoid_: recognition, re-identification

**Label Correction**:
A reviewer's edit to an event's assessment, preserved alongside the original **Model** label with editor and edit time.
_Avoid_: overwrite
