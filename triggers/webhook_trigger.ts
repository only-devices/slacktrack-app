import { Trigger } from "deno-slack-api/types.ts";
import WebhookWorkflow from "../workflows/webhook_workflow.ts";

const trigger: Trigger<typeof WebhookWorkflow.definition> = {
  type: "shortcut",
  name: "Create a YouTrack Ticket",
  description: "This workflow allows you to submit a new ticket to YouTrack",
  workflow: `#/workflows/${WebhookWorkflow.definition.callback_id}`,
  inputs: {
    interactivity: {
      value: "{{data.interactivity}}",
    },
    user_id: {
      value: "{{data.user_id}}",
    },
  },
};

export default trigger;