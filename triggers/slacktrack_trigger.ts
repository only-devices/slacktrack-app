import { Trigger } from "deno-slack-api/types.ts";
import { TriggerTypes } from "deno-slack-api/mod.ts";
import WebhookWorkflow from "../workflows/webhook_workflow.ts";

// A simplified and more standard trigger for a slack command
const trigger: Trigger<typeof WebhookWorkflow.definition> = {
  type: TriggerTypes.Shortcut,
  name: "SlackTrack",
  command: "/slacktrack",
  description: "Create a new YouTrack ticket",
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