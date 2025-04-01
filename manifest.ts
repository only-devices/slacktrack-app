import { Manifest } from "deno-slack-sdk/mod.ts";
import { WebhookTriggerFunction } from "./functions/webhook_function.ts";
import WebhookWorkflow from "./workflows/webhook_workflow.ts";

// Define the manifest
export default Manifest({
  name: "SlackTrack",
  description: "A workflow app that creates new tickets in YouTrack",
  slash_commands: [
    {
      command: "/slacktrack",
      description: "Create a new ticket in YouTrack"
    }
  ],
  icon: "assets/slacktrack_icon.png",
  functions: [WebhookTriggerFunction],
  workflows: [WebhookWorkflow],
  outgoingDomains: [
    "id5.youtrack.cloud",
    "mockington-fitchard.onrender.com"
  ],
  botScopes: [
    "commands",
    "chat:write",
    "workflow.steps:execute"
  ]
});