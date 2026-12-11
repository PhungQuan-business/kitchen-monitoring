# Group observations within anonymous camera sightings

The selected model does not track or re-identify people. Group consecutive detections only while a person remains in a continuous sighting on the same camera, allowing a 10-second detection gap; after that, a later sighting starts a new event. Reviewers may add identity annotations manually. This avoids making cross-camera identity matching a prerequisite while keeping repeated frame detections from creating separate events.

## Consequences

Events cannot be linked automatically across cameras or separate sightings. Any dashboard counts and rates describe saved observations, not unique staff members.
