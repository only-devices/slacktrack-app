import { DefineFunction, Schema, SlackFunction } from "deno-slack-sdk/mod.ts";
import { SlackAPIClient } from "deno-slack-api/types.ts";

// Define the function - export as a named export
export const WebhookTriggerFunction = DefineFunction({
  callback_id: "webhook_trigger_function",
  title: "Trigger Webhook",
  description: "Sends data to an external webhook",
  source_file: "functions/webhook_function.ts",
  input_parameters: {
    properties: {
      description: {
        type: Schema.types.string,
        description: "Description of the request",
      },
      summary: {
        type: Schema.types.string,
        description: "Summary of the request",
      },
      partner_name: {
        type: Schema.types.string,
        description: "Name of the partner",
      },
      partner_id: {
        type: Schema.types.string,
        description: "ID of the partner",
      },
      user_id: {
        type: Schema.slack.types.user_id,
        description: "User ID of the person who submitted the form",
      },
    },
    required: ["description", "summary", "partner_name", "partner_id", "user_id"],
  },
  output_parameters: {
    properties: {
      response: {
        type: Schema.types.string,
        description: "Response from the webhook",
      },
    },
    required: ["response"],
  },
});

// Implement the function - export as the default export
export default SlackFunction(WebhookTriggerFunction, async ({ inputs, client, env }) => {
  const { description, summary, partner_name, partner_id, user_id } = inputs;

  try {
    // Access environment variables
    const webhookUrl = new URL(env.WEBHOOK_URL);
    const bearerToken = env.BEARER_TOKEN;

    // Add query param to URL so it returns idReadable in the response
    webhookUrl.searchParams.append("fields", "idReadable");

    // Validate environment variables
    if (!webhookUrl || !bearerToken) {
      throw new Error("Missing required environment variables: WEBHOOK_URL or BEARER_TOKEN");
    }

    // Send data to the webhook
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${bearerToken}`
      },
      body: JSON.stringify({
        description: description,
        summary: summary,
        // Hard-coded SC project ID for now
        project: {
          id: "0-2"
        },
        customFields: [
          {
            value: {
              name: "Task",
              id: "99-182",
              $type: "EnumBundleElement"
            },
            name: "Type",
            id: "120-58",
            $type: "SingleEnumIssueCustomField"
          },
          {
            value: {
              name: "Open",
              id: "101-22",
              $type: "StateBundleElement"
            },
            name: "State",
            id: "120-40",
            $type: "StateIssueCustomField"
          },
          {
            value: partner_name,
            name: "Partner Name",
            id: "160-12",
            $type: "SimpleIssueCustomField"
          },
          {
            value: partner_id,
            name: "Partner ID",
            id: "160-11",
            $type: "SimpleIssueCustomField"
          },
          {
            value: "SlackTrack",
            name: "Issue Channel",
            id: "160-122",
            $type: "SimpleIssueCustomField"
          }
        ],
        tags: [
          {
            id: "6-227",
            $type: "Tag"
          }
        ]
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Webhook request failed: ${response.status} ${errorText}`);
    }

    const responseData = await response.json();

    // Extract the idReadable from the response data
    const idReadable = responseData.idReadable;

    // Build the URL using the idReadable parameter
    const issueUrl = `https://id5.youtrack.cloud/issue/${idReadable}`;

    // Post a message in the specified channel
    await client.chat.postMessage({
      channel: user_id,
      text: `✅ Ticket created! ${issueUrl}`,
    });

    return {
      outputs: {
        response: JSON.stringify(responseData),
      },
    };
  } catch (error) {
    // Type the error as any or Error to access the message property
    const err = error as Error;

    // Enhanced error logging
    console.error(`Error in webhook function: ${err.message}`);
    console.error(`Error stack: ${err.stack}`);

    // Post detailed error message to the channel
    await client.chat.postMessage({
      channel: user_id,
      text: `❌ Error creating ticket: ${err.message}\n\nPlease notify the SC team.`,
    });

    return {
      outputs: {
        response: `Error: ${err.message}`,
      },
    };
  }
});