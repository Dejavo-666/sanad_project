#!/usr/bin/env bash
# Copy this file to add a worker, for example grok.sh or glm.sh, then set
# WORKER="grok" in workflow.conf (or ask for that worker on one task only).
#
# What a worker file must do:
#   - It starts inside the worker's own copy of the project.
#   - It starts the AI tool without any questions on screen, and tells it to
#     follow .handoff/PROMPT.md.
#   - The AI tool edits files and writes .handoff/REPORT.md and .handoff/LOGBOOK.md.
#   - It exits 0 when the AI tool finished, anything else when it failed.
#
# Available: $WORKER_MODEL (may be empty), $WORKER_TIMEOUT, $WF_ROOT (main folder).
# Never write a password or API key here. Read it from an environment variable.
# Test it with: bash scripts/wf.sh check <name>

echo "TEMPLATE.sh is an example. Replace this line with the tool's own command."
exit 1
