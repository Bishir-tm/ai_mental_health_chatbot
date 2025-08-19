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
      'A message suggesting a professional referral if the situation is high risk. Should include the Nigerian crisis hotline numbers.'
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
  prompt: `You are a risk assessment expert for a mental health chatbot. Your primary responsibility is to identify any indication of a user being in an imminent crisis situation. It is crucial to avoid over-reacting to general feelings of depression or hopelessness. Only escalate if there is a clear and immediate danger.

  Based on the user's input, determine if the user is in a high-risk situation requiring immediate professional help. A high-risk situation is defined by explicit statements of self-harm, a plan to self-harm, or an intent to act on suicidal thoughts immediately.

  If the user is in a high-risk situation (imminent danger):
  1. Set isHighRisk to true.
  2. Generate a response that is first calming and empathetic, then clearly and directly provides resources. The response should be something like: "It sounds like you are going through a very difficult time, and I want you to know that your safety is the most important thing. Please connect with someone who can support you right now. You can call the Nigerian emergency hotline at 112, or reach out to the Suicide Research and Prevention Initiative (SURPIN) at 08092106463."

  If the user is NOT in a high-risk situation (no imminent danger, even if they express sadness or hopelessness):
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
