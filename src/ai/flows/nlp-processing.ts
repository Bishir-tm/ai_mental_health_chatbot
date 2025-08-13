// This file contains the Genkit flow for NLP Processing.
// It takes user input and processes it to understand the contextual meaning.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const NlpProcessingInputSchema = z.object({
  message: z.string().describe('The user message to be processed.'),
});
export type NlpProcessingInput = z.infer<typeof NlpProcessingInputSchema>;

const NlpProcessingOutputSchema = z.object({
  processedMessage: z.string().describe('The processed message with contextual understanding.'),
});
export type NlpProcessingOutput = z.infer<typeof NlpProcessingOutputSchema>;

export async function nlpProcessing(input: NlpProcessingInput): Promise<NlpProcessingOutput> {
  return nlpProcessingFlow(input);
}

const nlpProcessingPrompt = ai.definePrompt({
  name: 'nlpProcessingPrompt',
  input: {schema: NlpProcessingInputSchema},
  output: {schema: NlpProcessingOutputSchema},
  prompt: `You are an intelligent chatbot designed to understand the nuances of user messages.  Process the following message to understand its contextual meaning.  Return the processed message.

Message: {{{message}}}`,
});

const nlpProcessingFlow = ai.defineFlow(
  {
    name: 'nlpProcessingFlow',
    inputSchema: NlpProcessingInputSchema,
    outputSchema: NlpProcessingOutputSchema,
  },
  async input => {
    const {output} = await nlpProcessingPrompt(input);
    return output!;
  }
);
