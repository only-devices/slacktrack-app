import { DefineWorkflow, Schema } from "deno-slack-sdk/mod.ts";
import { WebhookTriggerFunction } from "../functions/webhook_function.ts";

// Define the workflow
const WebhookWorkflow = DefineWorkflow({
  callback_id: "webhook_workflow",
  title: "SlackTrack Workflow",
  description: "Slack Workflow that creates a ticket in YouTrack via webhook",
  input_parameters: {
    properties: {
      interactivity: {
        type: Schema.slack.types.interactivity,
      },
      user_id: {
        type: Schema.slack.types.user_id,
      },
    },
    required: ["interactivity", "user_id"]
  },
});

// Add a form step to collect the information
const formStep = WebhookWorkflow.addStep(
  Schema.slack.functions.OpenForm,
  {
    title: "New Ticket",
    interactivity: WebhookWorkflow.inputs.interactivity,
    submit_label: "Create ticket",
    fields: {
      elements: [
        {
          name: "ticket_type",
          title: "Ticket Type",
          type: Schema.types.string,
          enum: [
            "Solutions Consulting"
          ],
          choices: [
            {
            title: "Solutions Consulting",
            value: "SC",
          },
        ],
          description: "Select the ticket type",
          // Setting default as SC until new ticket types can be created later
          default: "SC"
        },
        {
          name: "summary",
          title: "Summary",
          type: Schema.types.string,
          description: "Enter a clear, concise summary of what's needed",
        },
        {
          name: "description",
          title: "Description",
          type: Schema.types.string,
          description: "Provide detailed information about the issue or request",
          long: true,
        },
        {
          name: "partner_name",
          title: "Partner Name",
          type: Schema.types.string,
          description: "Enter the partner name (this should match what's in Zoho)",
        },
        {
          name: "partner_id",
          title: "Partner ID",
          type: Schema.types.integer,
          minimum: 1,
          description: "Enter the partner's ID5 partner ID",
        }
      ],
      required: ["ticket_type","summary", "description", "partner_name", "partner_id"],
    },
  }
);

// Add the webhook trigger function step - using the WebhookTriggerFunction directly
WebhookWorkflow.addStep(WebhookTriggerFunction, {
  summary: formStep.outputs.fields.summary,
  description: formStep.outputs.fields.description,
  partner_name: formStep.outputs.fields.partner_name,
  partner_id: formStep.outputs.fields.partner_id,
  user_id: WebhookWorkflow.inputs.user_id,
});

export default WebhookWorkflow;