import { PIPELINE_STEPS, pipelineStates } from "@/lib/lead-pipeline";
import type { CrmLead } from "@/lib/crm-types";

export function LeadPipeline({ lead }: { lead: CrmLead }) {
  const states = pipelineStates(lead);
  return (
    <ol className="lead-pipeline" aria-label="Lead pipeline">
      {PIPELINE_STEPS.map((step, index) => (
        <li key={step.id} className={`lead-pipeline-step is-${states[index]}`}>
          <span className="lead-pipeline-dot" aria-hidden="true" />
          <span className="lead-pipeline-label">
            <span className="pipeline-full">{step.label}</span>
            <span className="pipeline-short">{step.shortLabel}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
