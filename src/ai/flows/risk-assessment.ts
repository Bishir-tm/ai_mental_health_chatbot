'use server';

/**
 * @fileOverview Implements the risk assessment flow for the HopeChat application.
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
  response: z.string().describe('A message suggesting a professional referral if the situation is high risk.'),
});
export type RiskAssessmentOutput = z.infer<typeof RiskAssessmentOutputSchema>;

export async function assessRisk(input: RiskAssessmentInput): Promise<RiskAssessmentOutput> {
  return assessRiskFlow(input);
}

const prompt = ai.definePrompt({
  name: 'riskAssessmentPrompt',
  input: {schema: RiskAssessmentInputSchema},
  output: {schema: RiskAssessmentOutputSchema},
  prompt: `You are a risk assessment expert for a mental health chatbot.

  Based on the user's input, determine if the user is in a high-risk situation requiring professional help.
  If the user is in a high-risk situation, set isHighRisk to true and generate a message suggesting a professional referral.
  If the user is not in a high-risk situation, set isHighRisk to false and leave the response empty.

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
