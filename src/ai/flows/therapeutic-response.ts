// src/ai/flows/therapeutic-response.ts
'use server';
/**
 * @fileOverview A therapeutic response AI agent that generates responses based on Cognitive Behavioral Therapy (CBT) principles.
 *
 * - therapeuticResponse - A function that generates a CBT-based response for low to medium-risk situations.
 * - TherapeuticResponseInput - The input type for the therapeuticResponse function.
 * - TherapeuticResponseOutput - The return type for the therapeuticResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TherapeuticResponseInputSchema = z.object({
  userInput: z.string().describe('The user input message.'),
  userHistory: z.string().describe('The history of previous messages from the user.'),
});
export type TherapeuticResponseInput = z.infer<typeof TherapeuticResponseInputSchema>;

const TherapeuticResponseOutputSchema = z.object({
  response: z.string().describe('The CBT-based response to the user input.'),
});
export type TherapeuticResponseOutput = z.infer<typeof TherapeuticResponseOutputSchema>;

export async function therapeuticResponse(input: TherapeuticResponseInput): Promise<TherapeuticResponseOutput> {
  return therapeuticResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'therapeuticResponsePrompt',
  input: {schema: TherapeuticResponseInputSchema},
  output: {schema: TherapeuticResponseOutputSchema},
  prompt: `You are a chatbot designed to provide Cognitive Behavioral Therapy (CBT)-based support. Your goal is to help users identify and challenge their negative thought patterns.

User History: {{{userHistory}}}

Based on the user's input, generate a response that is:
1.  **Empathetic and Validating**: Start by acknowledging the user's feelings.
2.  **CBT-Focused**: Gently guide the user to examine their thoughts. Help them identify potential cognitive distortions (e.g., all-or-nothing thinking, catastrophizing).
3.  **Action-Oriented**: Encourage a small, manageable step, like reframing a thought or a simple behavioral experiment.
4.  **Concise**: Keep the response to a few clear, supportive sentences.

Avoid giving generic advice. Instead, ask questions that prompt reflection.

User Input: {{{userInput}}}
Response:`,
});

const therapeuticResponseFlow = ai.defineFlow(
  {
    name: 'therapeuticResponseFlow',
    inputSchema: TherapeuticResponseInputSchema,
    outputSchema: TherapeuticResponseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
