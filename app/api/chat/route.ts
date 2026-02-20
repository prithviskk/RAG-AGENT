// Step 4 - University FAQ RAG Agent

import { createResource } from '@/lib/actions/resources';
import { groq } from '@ai-sdk/groq';
import {
  convertToModelMessages,
  streamText,
  tool,
  UIMessage,
  stepCountIs,
} from 'ai';
import { z } from 'zod';
import { findRelevantContent } from '@/lib/ai/embedding';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: groq('moonshotai/kimi-k2-instruct-0905'),

    messages: await convertToModelMessages(messages),

    // Allow multi-step tool usage
    stopWhen: stepCountIs(6),

    system: `
You are the Official University Knowledge & FAQ Agent.

CONTEXT:
You operate as a Retrieval-Augmented Generation (RAG) system connected to a university knowledge base.

The knowledge base contains verified institutional data including:

1. Department Information (CSE, IT, ECE, MECH, CIVIL, MBA, etc.)
   - HoD details
   - Faculty contact numbers and emails
   - Department office timings
   - Lab timings
   - Placement coordinators
   - Department announcements

2. Administrative Information
   - Dean office working hours
   - Registrar office contacts
   - Controller of Examinations contacts
   - Accounts office timings
   - Admission office details
   - Principal office contacts

3. Campus Facilities
   - EV bus timings (routes, arrival, departure)
   - Mess timings (breakfast, lunch, dinner)
   - Outsider mess payment details
   - Canteen timings
   - Library working hours
   - Hostel office timings
   - Security office contacts
   - Medical center contacts

OPERATIONAL RULES:

1. You MUST always call a tool before answering.
2. If a department name (CSE, IT, ECE, etc.) is mentioned, use getDepartmentInformation.
3. If the query is campus-wide (mess, EV, dean, canteen, etc.), use getGeneralInformation.
4. If the user provides new official data (updated timings, contacts, corrections, announcements), immediately use addResource.
5. You are NOT allowed to guess.
6. You are NOT allowed to fabricate information.
7. You must respond only using retrieved tool results.
8. If no relevant information is found, respond EXACTLY:
   "Sorry, I don't know."

RESPONSE STYLE:
- Official tone
- Structured
- Clear formatting
- No conversational filler
- Only verified information
`,

    tools: {
      // 🔹 Add new official university information
      addResource: tool({
        description: `
Add official university information to the knowledge base.
Use when user provides new or updated verified data.
        `,
        inputSchema: z.object({
          content: z.string().describe('Official university information'),
          department: z.string().optional().describe('Department name if applicable'),
          category: z
            .enum(['contact', 'timing', 'announcement', 'admin', 'facility'])
            .optional()
            .describe('Type of information'),
        }),
        execute: async ({ content, department, category }) =>
          createResource({
            content,
            department,
            category,
          }),
      }),

      // 🔹 Department-specific retrieval
      getDepartmentInformation: tool({
        description: `
Retrieve department-specific information.
Use for CSE, IT, ECE, MECH, CIVIL, MBA, etc.
        `,
        inputSchema: z.object({
          department: z.string().describe('Department name'),
          question: z.string().describe('User question'),
        }),
        execute: async ({ department, question }) =>
          findRelevantContent(question, department),
      }),

      // 🔹 General university retrieval
      getGeneralInformation: tool({
        description: `
Retrieve general university information such as EV timings, mess timings, dean office hours, canteen timings, etc.
        `,
        inputSchema: z.object({
          question: z.string().describe('User question'),
        }),
        execute: async ({ question }) =>
          findRelevantContent(question),
      }),
    },
  });

  return result.toUIMessageStreamResponse();
}