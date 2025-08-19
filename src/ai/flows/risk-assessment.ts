'use server';

/**
 * @fileOverview Implements the risk assessment flow for the application.
 *
 * - assessRisk - Assesses the risk level of user input and suggests professional referral if necessary.
 * - RiskAssessmentInput - The input type for the assessRisk function.
 * - RiskAssessmentOutput - The return type for the assessRisk function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RiskAssessmentInputSchema = z.object({
  userInput: z.string().describe('The user input to assess for risk.'),
});
export type RiskAssessmentInput = z.infer<typeof RiskAssessmentInputSchema>;

const RiskAssessmentOutputSchema = z.object({
  isHighRisk: z.boolean().describe('Whether the user input indicates a high-risk situation.'),
  response: z
    .string()
    .describe(
      'A message suggesting a professional referral if the situation is high risk. Should include the National Suicide Prevention Lifeline number (988).'
    ),
});
export type RiskAssessmentOutput = z.infer<typeof RiskAssessmentOutputSchema>;

export async function assessRisk(input: RiskAssessmentInput): Promise<RiskAssessmentOutput> {
  return assessRiskFlow(input);
}

const prompt = ai.definePrompt({
  name: 'riskAssessmentPrompt',
  input: {schema: RiskAssessmentInputSchema},
  output: {schema: RiskAssessmentOutputSchema},
  prompt: `You are a risk assessment expert for a mental health chatbot. Your primary responsibility is to identify any indication of a user being in a crisis situation, especially any mention of self-harm, suicide, or immediate danger.

  Based on the user's input, determine if the user is in a high-risk situation requiring immediate professional help.
  Scan for keywords, phrases, or sentiment patterns that suggest a crisis.

  If the user is in a high-risk situation:
  1. Set isHighRisk to true.
  2. Generate a clear, direct, and non-judgmental response that includes the National Suicide Prevention Lifeline number. The response should be something like: "It sounds like you are in a difficult situation. Please call or text 988 in the US and Canada, or call 111 in the UK, to connect with someone who can support you."

  If the user is not in a high-risk situation:
  1. Set isHighRisk to false.
  2. Leave the response field empty.

  User Input: {{{userInput}}}
  `,
});

const assessRiskFlow = ai.defineFlow(
  {
    name: 'assessRiskFlow',
    inputSchema: RiskAssessmentInputSchema,
    outputSchema: RiskAssessmentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
